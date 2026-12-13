import { getTranslations } from "next-intl/server";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { CategoryRow } from "@/modules/catalog/categories";

export interface CategoryFormOption {
  id: string;
  name: string;
}

export interface CategoryFormProps {
  locale: string;
  action: (formData: FormData) => void | Promise<void>;
  initial?: CategoryRow | null;
  parentOptions: CategoryFormOption[];
  error?: string;
  success?: string;
}

export async function CategoryForm({
  locale,
  action,
  initial,
  parentOptions,
  error,
  success,
}: CategoryFormProps) {
  const t = await getTranslations({ locale, namespace: "Admin" });
  const translations = initial?.translations?.["es-MX"];
  const errorMessage =
    error === "slug_taken"
      ? t("categorySlugTaken")
      : error === "parent_cycle"
        ? t("categoryParentCycle")
        : error === "parent_missing"
          ? t("categoryParentMissing")
          : error === "invalid_input"
            ? t("categoryInvalidInput")
            : error
              ? t("categorySaveFailed")
              : null;

  return (
    <div className="space-y-4">
      {success === "created" && <Alert tone="success">{t("categoryCreated")}</Alert>}
      {success === "saved" && <Alert tone="success">{t("categorySaved")}</Alert>}
      {errorMessage && (
        <Alert tone="danger" live="assertive">
          {errorMessage}
        </Alert>
      )}

      <form action={action} className="space-y-5">
        <input type="hidden" name="locale" value={locale} />
        {initial && <input type="hidden" name="categoryId" value={initial.id} />}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field htmlFor="name" label={t("categoryName")} required>
            <Input id="name" name="name" type="text" defaultValue={initial?.name ?? ""} required />
          </Field>
          <Field htmlFor="nameEs" label={t("categoryNameEs")}>
            <Input id="nameEs" name="nameEs" type="text" defaultValue={translations?.name ?? ""} />
          </Field>
        </div>

        <Field htmlFor="slug" label={t("categorySlug")} required>
          <Input
            id="slug"
            name="slug"
            type="text"
            defaultValue={initial?.slug ?? ""}
            pattern="[a-z0-9-]+"
            required
          />
        </Field>

        <Field htmlFor="description" label={t("categoryDescription")}>
          <Textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={initial?.description ?? ""}
          />
        </Field>

        <Field htmlFor="descriptionEs" label={t("categoryDescriptionEs")}>
          <Textarea
            id="descriptionEs"
            name="descriptionEs"
            rows={3}
            defaultValue={translations?.description ?? ""}
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field htmlFor="parentId" label={t("categoryParent")}>
            <Select id="parentId" name="parentId" defaultValue={initial?.parentId ?? ""}>
              <option value="">{t("categoryNoParent")}</option>
              {parentOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field htmlFor="sortOrder" label={t("categorySortOrder")}>
            <Input
              id="sortOrder"
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={initial?.sortOrder ?? 0}
            />
          </Field>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox id="isActive" name="isActive" defaultChecked={initial?.isActive ?? true} />
          <label htmlFor="isActive" className="text-sm text-fg-default">
            {t("categoryActive")}
          </label>
        </div>

        <Button type="submit" variant="primary">
          {initial ? t("saveCategory") : t("createCategory")}
        </Button>
      </form>
    </div>
  );
}
