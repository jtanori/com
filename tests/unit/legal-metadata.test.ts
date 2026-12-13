import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getLegalBundle: vi.fn() }));
vi.mock("@/config/legal", () => ({ getLegalBundle: mocks.getLegalBundle }));

import { buildLegalMetadata } from "@/components/sections/legal-metadata";

beforeEach(() => {
  process.env.APP_URL = "https://shop.test";
  mocks.getLegalBundle.mockReset();
});

describe("Unit: legal page metadata (ISS-220)", () => {
  it("uses the document title and summary from the legal bundle", async () => {
    mocks.getLegalBundle.mockResolvedValue({
      documents: {
        terms: { title: "Terms of Service", summary: "The rules of the store." },
      },
    });

    const meta = await buildLegalMetadata("es-MX", "terms");

    expect(meta.title).toBe("Terms of Service");
    expect(meta.description).toBe("The rules of the store.");
    expect(meta.alternates?.canonical).toBe("https://shop.test/es-MX/terms");
    const languages = meta.alternates?.languages as Record<string, string>;
    expect(Object.keys(languages).sort()).toEqual(["en", "es-MX", "x-default"]);
  });

  it("uses the bundle fallback when the database is unavailable", async () => {
    mocks.getLegalBundle.mockResolvedValue({
      databaseAvailable: false,
      documents: {
        privacy: { title: "Privacy Notice (draft)", summary: "Fallback copy." },
      },
    });

    const meta = await buildLegalMetadata("en", "privacy");
    expect(meta.title).toBe("Privacy Notice (draft)");
    expect(meta.alternates?.canonical).toBe("https://shop.test/en/privacy");
  });
});
