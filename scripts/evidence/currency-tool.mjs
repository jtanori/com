#!/usr/bin/env node
// Store-currency helper for acceptance evidence runs.
// Usage (from the repository root):
//   node scripts/evidence/currency-tool.mjs           -> print current currency
//   node scripts/evidence/currency-tool.mjs --set USD -> set currency to USD
//   node scripts/evidence/currency-tool.mjs --set MXN -> set currency to MXN
// DATABASE_URL comes from the environment, or from .env in the repo root.

import { readFileSync } from "node:fs";

function resolveDbUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const names = ["DATABASE_URL", "POSTGRES_URL", "POSTGRES_PRISMA_URL"];
  let text = "";
  try {
    text = readFileSync(".env", "utf8");
  } catch {
    console.error("No DATABASE_URL in environment and no .env file found.");
    process.exit(1);
  }
  for (const name of names) {
    const m = text.match(new RegExp("^" + name + "=(.*)$", "m"));
    if (m) {
      const raw = m[1].trim().split(String.fromCharCode(32)).join("");
      return raw.split(String.fromCharCode(34)).join("").split(String.fromCharCode(39)).join("");
    }
  }
  console.error("No DATABASE_URL (or POSTGRES_URL) line found in .env.");
  process.exit(1);
}

const url = resolveDbUrl();
const { default: postgres } = await import("postgres");
const sql = postgres(url);

const arg = process.argv[2];
const value = (process.argv[3] || "").toUpperCase();

if (arg === "--set") {
  if (value !== "USD" && value !== "MXN") {
    console.error("Usage: node scripts/evidence/currency-tool.mjs --set USD|MXN");
    process.exit(1);
  }
  await sql.unsafe("update store_currency_settings set currency = '" + value + "' where id = 1");
  console.log("currency set to " + value);
}

const rows = await sql.unsafe("select id, currency from store_currency_settings");
console.log(rows);
await sql.end();
