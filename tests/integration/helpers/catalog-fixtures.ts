import { db } from "@/infrastructure/db/client";
import { fixtureCategoryId } from "../../helpers/catalog-fixtures";

/** For integration tests that use the application pool. */
export function testCategoryId(slug?: string): Promise<string> {
  return fixtureCategoryId(db, slug);
}
