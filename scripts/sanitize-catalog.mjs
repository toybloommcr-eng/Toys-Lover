/**
 * Build a browser-safe copy of the CRM catalogue.
 * data/crm/products.json stays the dashboard source of truth.
 * Internal theme/tag labels such as "Telegram stock" are omitted from the copy
 * the site bundles, so they are not shipped to the browser.
 */
import { readFile, writeFile } from "node:fs/promises";

const SOURCE = "data/crm/products.json";
const OUT = "data/crm/products.public.json";
const INTERNAL = new Set(["telegram stock", "whatsapp new stock"]);

function isInternal(value) {
  return typeof value === "string" && INTERNAL.has(value.trim().toLowerCase());
}

const products = JSON.parse(await readFile(SOURCE, "utf8"));
let cleared = 0;
for (const product of products) {
  if (isInternal(product.theme)) {
    product.theme = "";
    cleared += 1;
  }
  if (Array.isArray(product.tags)) {
    const next = product.tags.filter((tag) => !isInternal(tag));
    if (next.length !== product.tags.length) cleared += 1;
    product.tags = next;
  }
}

await writeFile(OUT, `${JSON.stringify(products)}\n`);
console.log(`Wrote ${OUT} with ${cleared} internal theme/tag values removed.`);
