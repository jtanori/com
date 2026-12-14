import { and, asc, eq, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { z } from "zod";
import { db } from "@/infrastructure/db/client";
import { categories, products } from "@/infrastructure/db/schema";
import { recordAuditEvent } from "@/modules/authorization/owner-governance";
import { isUniqueViolation } from "./errors";

/**
 * Category administration and resolution (CAT-AC-01…08).
 *
 * A product has exactly one category (the existing `products.category_id`
 * foreign key). Category names are canonical in `name` (en) with optional
 * per-locale overrides in `translations`; `search_tokens` holds the normalized
 * tokens used by admin search and import matching.
 */

export const CATEGORY_LOCALES = ["en", "es-MX"] as const;
export type CategoryLocale = (typeof CATEGORY_LOCALES)[number];

export interface CategoryTranslations {
  [locale: string]: { name?: string; description?: string };
}

const CategoryTranslationSchema = z
  .object({
    name: z.string().trim().min(1).max(255).optional(),
    description: z.string().trim().max(5000).optional(),
  })
  .strict();

const CategorySlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(255)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be kebab-case");

export const CategoryInputSchema = z
  .object({
    name: z.string().trim().min(1).max(255),
    slug: CategorySlugSchema,
    description: z.string().trim().max(5000).optional(),
    translations: z.record(z.string(), CategoryTranslationSchema).default({}),
    parentId: z.string().uuid().nullable().optional(),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().min(0).max(100000).default(0),
  })
  .superRefine((value, ctx) => {
    for (const locale of Object.keys(value.translations)) {
      if (!CATEGORY_LOCALES.includes(locale as CategoryLocale)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["translations", locale],
          message: `Unsupported category locale: ${locale}`,
        });
      }
    }
    // `en` is the canonical `name`; storing a duplicate override invites drift.
    if (value.translations.en?.name || value.translations.en?.description) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["translations", "en"],
        message: "Use the canonical name/description for en",
      });
    }
  });

export type CategoryInput = z.infer<typeof CategoryInputSchema>;

export interface CategoryLike {
  id: string;
  name: string;
  slug: string;
  translations?: CategoryTranslations | null;
  isActive?: boolean;
  parentId?: string | null;
}

export function normalizeCategoryText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Stable, deduplicated tokens for search. */
export function tokenizeCategoryText(...values: Array<string | null | undefined>): string[] {
  const tokens = new Set<string>();
  for (const value of values) {
    for (const token of normalizeCategoryText(value ?? "").split(/\s+/)) {
      if (token) tokens.add(token);
    }
  }
  return [...tokens].sort();
}

export function buildCategorySearchTokens(input: {
  name: string;
  slug: string;
  description?: string | null;
  translations?: CategoryTranslations | null;
}): string[] {
  const localized = Object.values(input.translations ?? {}).flatMap((translation) => [
    translation.name,
    translation.description,
  ]);
  return tokenizeCategoryText(
    input.name,
    input.slug.replace(/-/g, " "),
    input.description,
    ...localized,
  );
}

/**
 * Tokens used to *match* an import value to a category. Descriptions are
 * deliberately excluded: a word that merely appears in prose must never
 * silently pull products into the wrong category.
 */
export function buildCategoryMatchTokens(input: {
  name: string;
  slug: string;
  translations?: CategoryTranslations | null;
}): string[] {
  const localized = Object.values(input.translations ?? {}).map((translation) => translation.name);
  return tokenizeCategoryText(input.name, input.slug.replace(/-/g, " "), ...localized);
}

function localeCandidates(locale: string): string[] {
  const base = locale.split("-")[0] ?? locale;
  return [...new Set([locale, base])];
}

export function categoryName(category: CategoryLike, locale: string): string {
  for (const candidate of localeCandidates(locale)) {
    const translated = category.translations?.[candidate]?.name?.trim();
    if (translated) return translated;
  }
  return category.name;
}

export type CategoryResolution =
  | { status: "resolved"; category: CategoryLike }
  | { status: "ambiguous"; candidates: CategoryLike[] }
  | { status: "unknown"; candidates: CategoryLike[] };

function categoryKeys(category: CategoryLike): Set<string> {
  const keys = new Set<string>();
  const add = (value: string | null | undefined) => {
    const normalized = normalizeCategoryText(value ?? "");
    if (normalized) keys.add(normalized);
  };
  add(category.slug);
  add(category.name);
  add(normalizeCategoryText(category.name).replace(/\s+/g, "-"));
  for (const translation of Object.values(category.translations ?? {})) {
    add(translation.name);
  }
  return keys;
}

/**
 * Resolve a raw import value to exactly one category.
 *
 * Precedence: exact slug/name (any locale) → slugified name → unique token
 * containment. Duplicate matches are ambiguous rather than guessed.
 */
export function resolveCategoryValue(
  raw: string,
  list: readonly CategoryLike[],
): CategoryResolution {
  const value = raw.trim();
  if (!value) return { status: "unknown", candidates: [] };

  const normalized = normalizeCategoryText(value);
  const slugified = normalized.replace(/\s+/g, "-");

  const exact = list.filter((category) => {
    const keys = categoryKeys(category);
    return keys.has(normalized) || keys.has(slugified);
  });
  if (exact.length === 1) return { status: "resolved", category: exact[0]! };
  if (exact.length > 1) return { status: "ambiguous", candidates: exact };

  const queryTokens = tokenizeCategoryText(value);
  if (queryTokens.length === 0) return { status: "unknown", candidates: [] };

  const scored = list
    .map((category) => {
      const tokens = new Set(buildCategoryMatchTokens(category));
      const matches = queryTokens.filter((token) => tokens.has(token)).length;
      return { category, matches };
    })
    .filter((entry) => entry.matches === queryTokens.length)
    .sort((a, b) => b.matches - a.matches)
    .map((entry) => entry.category);

  if (scored.length === 1) return { status: "resolved", category: scored[0]! };
  if (scored.length > 1) return { status: "ambiguous", candidates: scored.slice(0, 5) };
  return { status: "unknown", candidates: [] };
}

export class CategorySlugTakenError extends Error {
  constructor(public readonly slug: string) {
    super(`Category slug already exists: ${slug}`);
    this.name = "CategorySlugTakenError";
  }
}

export class CategoryNotFoundError extends Error {
  constructor(id: string) {
    super(`Category not found: ${id}`);
    this.name = "CategoryNotFoundError";
  }
}

export class CategoryInactiveError extends Error {
  constructor(id: string) {
    super(`Category is inactive: ${id}`);
    this.name = "CategoryInactiveError";
  }
}

export class CategoryInUseError extends Error {
  constructor(
    id: string,
    public readonly productCount: number,
  ) {
    super(`Category ${id} is used by ${productCount} product(s); reassign them first`);
    this.name = "CategoryInUseError";
  }
}

export class CategoryParentCycleError extends Error {
  constructor() {
    super("A category cannot be its own parent or descend from itself");
    this.name = "CategoryParentCycleError";
  }
}

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  translations: CategoryTranslations;
  searchTokens: string[];
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  parentName?: string | null;
  productCount?: number;
}

const parentCategory = alias(categories, "parent_category");

const categoryColumns = {
  id: categories.id,
  name: categories.name,
  slug: categories.slug,
  description: categories.description,
  translations: categories.translations,
  searchTokens: categories.searchTokens,
  parentId: categories.parentId,
  isActive: categories.isActive,
  sortOrder: categories.sortOrder,
  createdAt: categories.createdAt,
  updatedAt: categories.updatedAt,
};

export async function listCategories(
  options: {
    q?: string;
    active?: boolean;
    page?: number;
    pageSize?: number;
  } = {},
): Promise<{ rows: CategoryRow[]; hasMore: boolean }> {
  const page = Math.max(1, options.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, options.pageSize ?? 25));
  const tokens = tokenizeCategoryText(options.q ?? "");
  const conditions = [
    options.active === undefined ? undefined : eq(categories.isActive, options.active),
    ...tokens.map(
      (token) =>
        sql`exists (select 1 from unnest(${categories.searchTokens}) as token where token like ${`${token}%`})`,
    ),
  ].filter((condition): condition is NonNullable<typeof condition> => Boolean(condition));

  const rows = await db
    .select({
      ...categoryColumns,
      parentName: parentCategory.name,
      productCount: sql<number>`(
        select count(*)::int from ${products}
        where ${products.categoryId} = ${categories.id}
      )`,
    })
    .from(categories)
    .leftJoin(parentCategory, eq(parentCategory.id, categories.parentId))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(categories.sortOrder), asc(categories.name))
    .limit(pageSize + 1)
    .offset((page - 1) * pageSize);

  return { rows: rows.slice(0, pageSize), hasMore: rows.length > pageSize };
}

export async function getCategory(id: string): Promise<CategoryRow | null> {
  const [row] = await db.select(categoryColumns).from(categories).where(eq(categories.id, id));
  return row ?? null;
}

export type CategoryChoice = Pick<
  CategoryRow,
  "id" | "name" | "slug" | "translations" | "sortOrder"
>;

/**
 * One query for the product forms: the active categories a product may be
 * assigned to, plus whether *any* category exists. The distinction lets the
 * empty state say "create a category" versus "activate one".
 */
export async function listCategoryChoices(): Promise<{
  assignable: CategoryChoice[];
  hasAny: boolean;
}> {
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      translations: categories.translations,
      sortOrder: categories.sortOrder,
      isActive: categories.isActive,
    })
    .from(categories)
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  return {
    assignable: rows.filter((row) => row.isActive).map(({ isActive: _isActive, ...row }) => row),
    hasAny: rows.length > 0,
  };
}

export async function listCategoryMatchCandidates(): Promise<CategoryLike[]> {
  return db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      translations: categories.translations,
      isActive: categories.isActive,
      parentId: categories.parentId,
    })
    .from(categories)
    .orderBy(asc(categories.sortOrder), asc(categories.name));
}

type CategoryDatabase = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];

async function lockCategory(id: string, database: CategoryDatabase): Promise<CategoryRow> {
  const [row] = await database
    .select(categoryColumns)
    .from(categories)
    .where(eq(categories.id, id))
    .for("update");
  if (!row) throw new CategoryNotFoundError(id);
  return row;
}

async function assertCategoryCanDeactivate(
  category: Pick<CategoryRow, "id" | "isActive">,
  database: CategoryDatabase,
): Promise<void> {
  if (!category.isActive) return;
  const [row] = await database
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(eq(products.categoryId, category.id));
  const count = row?.count ?? 0;
  if (count > 0) throw new CategoryInUseError(category.id, count);
}

async function assertParentIsValid(
  parentId: string | null | undefined,
  categoryId: string | undefined,
  database: CategoryDatabase,
): Promise<void> {
  if (!parentId) return;
  if (categoryId && parentId === categoryId) throw new CategoryParentCycleError();

  let current: string | null = parentId;
  const seen = new Set<string>();
  while (current) {
    if (seen.has(current)) throw new CategoryParentCycleError();
    seen.add(current);
    const [row] = await database
      .select({ id: categories.id, parentId: categories.parentId })
      .from(categories)
      .where(eq(categories.id, current));
    if (!row) throw new CategoryNotFoundError(current);
    if (categoryId && row.id === categoryId) throw new CategoryParentCycleError();
    current = row.parentId;
  }
}

export async function createCategory(
  input: CategoryInput,
  actorUserId: string,
): Promise<CategoryRow> {
  const parsed = CategoryInputSchema.parse(input);
  const searchTokens = buildCategorySearchTokens(parsed);

  try {
    return await db.transaction(async (tx) => {
      await assertParentIsValid(parsed.parentId, undefined, tx);
      const [row] = await tx
        .insert(categories)
        .values({
          name: parsed.name,
          slug: parsed.slug,
          description: parsed.description ?? null,
          translations: parsed.translations,
          searchTokens,
          parentId: parsed.parentId ?? null,
          isActive: parsed.isActive,
          sortOrder: parsed.sortOrder,
        })
        .returning(categoryColumns);
      if (!row) throw new Error("Category insert returned no row");

      await recordAuditEvent(
        {
          actorUserId,
          action: "category.create",
          entityType: "category",
          entityId: row.id,
          after: { name: row.name, slug: row.slug, isActive: row.isActive },
        },
        tx,
      );
      return row;
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw new CategorySlugTakenError(parsed.slug);
    throw error;
  }
}

export async function updateCategory(
  id: string,
  input: CategoryInput,
  actorUserId: string,
): Promise<CategoryRow> {
  const parsed = CategoryInputSchema.parse(input);
  const searchTokens = buildCategorySearchTokens(parsed);

  try {
    return await db.transaction(async (tx) => {
      const existing = await lockCategory(id, tx);
      await assertParentIsValid(parsed.parentId, id, tx);
      if (existing.isActive && !parsed.isActive) {
        await assertCategoryCanDeactivate(existing, tx);
      }

      const [row] = await tx
        .update(categories)
        .set({
          name: parsed.name,
          slug: parsed.slug,
          description: parsed.description ?? null,
          translations: parsed.translations,
          searchTokens,
          parentId: parsed.parentId ?? null,
          isActive: parsed.isActive,
          sortOrder: parsed.sortOrder,
          updatedAt: new Date(),
        })
        .where(eq(categories.id, id))
        .returning(categoryColumns);
      if (!row) throw new CategoryNotFoundError(id);

      await recordAuditEvent(
        {
          actorUserId,
          action: "category.update",
          entityType: "category",
          entityId: id,
          before: {
            name: existing.name,
            slug: existing.slug,
            isActive: existing.isActive,
            parentId: existing.parentId,
            sortOrder: existing.sortOrder,
          },
          after: {
            name: row.name,
            slug: row.slug,
            isActive: row.isActive,
            parentId: row.parentId,
            sortOrder: row.sortOrder,
          },
        },
        tx,
      );
      return row;
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw new CategorySlugTakenError(parsed.slug);
    throw error;
  }
}

export async function setCategoryActive(
  id: string,
  isActive: boolean,
  actorUserId: string,
): Promise<CategoryRow> {
  return db.transaction(async (tx) => {
    const existing = await lockCategory(id, tx);
    if (!isActive) await assertCategoryCanDeactivate(existing, tx);

    const [row] = await tx
      .update(categories)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(categories.id, id))
      .returning(categoryColumns);
    if (!row) throw new CategoryNotFoundError(id);

    await recordAuditEvent(
      {
        actorUserId,
        action: isActive ? "category.activate" : "category.deactivate",
        entityType: "category",
        entityId: id,
        before: { isActive: existing.isActive },
        after: { isActive: row.isActive },
      },
      tx,
    );
    return row;
  });
}

/**
 * Product writers call this before inserting/updating `category_id`.
 * Missing and inactive categories are distinct, actionable failures.
 */
export async function assertAssignableCategory(
  categoryId: string | null | undefined,
  database: CategoryDatabase = db,
): Promise<string> {
  if (!categoryId) {
    throw new CategoryNotFoundError("(missing)");
  }
  // Lock the category row so a concurrent deactivation either waits for this
  // product write or is seen as inactive by it; the two operations serialize.
  const [row] = await database
    .select({ id: categories.id, isActive: categories.isActive })
    .from(categories)
    .where(eq(categories.id, categoryId))
    .for("update");
  if (!row) throw new CategoryNotFoundError(categoryId);
  if (!row.isActive) throw new CategoryInactiveError(categoryId);
  return row.id;
}
