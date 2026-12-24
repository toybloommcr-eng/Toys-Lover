/**
 * Strip internal sourcing notes from data/crm/products.json.
 * Only removes or rewrites existing sentences. Does not add product facts.
 * Leaves prices, stock, MOQ, costPrice, images, and titles unchanged.
 */
import { readFile, writeFile } from "node:fs/promises";

const FILE = "data/crm/products.json";

function cleanCopy(text) {
  if (typeof text !== "string" || !text) return text;
  return text
    .replace(/\s*Manchester Toys Telegram stock(?:\s*\([^)]+\))?\.?/gi, " ")
    .replace(/\s*Wholesale Stock Manchester Toys\s*[–-]\s*Telegram\.?/gi, " ")
    .replace(/\s*In stock Message us on Telegram to order\.?/gi, " In stock.")
    .replace(/\s*In stock in Manchester\.\s*Order via Telegram\.?/gi, " In stock in Manchester.")
    .replace(/\s*Order via Telegram\.?/gi, " ")
    .replace(/\s*Message us on Telegram to order\.?/gi, " ")
    .replace(/\s*Or DM FOR BULK PRICE\.?/gi, " ")
    .replace(/\s*DM FOR BULK PRICE\.?/gi, " ")
    .replace(/\s*DM for bulk(?:\/box)? price\.?/gi, " ")
    .replace(/\s*Added from WhatsApp photos[^.]*\.?/gi, " ")
    .replace(
      /\s*Photographed from the new delivery, centred in a square frame so the toy is easy to recognise on every screen\.?/gi,
      " ",
    )
    .replace(/\s*Photographed from the New Products delivery in a sharp HD white frame\.?/gi, " ")
    .replace(/\s*Centred on a clean white frame so the toy stays sharp on every screen\.?/gi, " ")
    .replace(/\s*Photographed on a clean white frame so the toy stays sharp on every screen\.?/gi, " ")
    .replace(
      /\s*Soft sensory import from the China listings tray, photographed for the Toy Bloom catalog\.?/gi,
      " ",
    )
    .replace(/\s*from the China listings tray/gi, "")
    .replace(/\s*from the new tray/gi, "")
    .replace(/\s*from the extra tray/gi, "")
    .replace(/\s*from the new delivery/gi, "")
    .replace(/\s*Photographed from[^.]*\.?/gi, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+—\s+—/g, " —")
    .replace(/[ \t]+—[ \t]+/g, " — ")
    .replace(/^\s+|\s+$/g, "")
    .replace(/[ \t]{2,}/g, " ");
}

function cleanFeature(text) {
  const cleaned = cleanCopy(text);
  if (!cleaned) return null;
  if (/^new delivery$/i.test(cleaned)) return null;
  if (/^dm for bulk/i.test(cleaned)) return null;
  if (/whatsapp photos/i.test(cleaned)) return null;
  return cleaned;
}

const products = JSON.parse(await readFile(FILE, "utf8"));
let changed = 0;
for (const product of products) {
  const before = JSON.stringify({
    description: product.description,
    shortDescription: product.shortDescription,
    features: product.features,
    safety: product.safety,
    materials: product.materials,
  });
  if (typeof product.description === "string") product.description = cleanCopy(product.description);
  if (typeof product.shortDescription === "string") {
    product.shortDescription = cleanCopy(product.shortDescription);
  }
  if (typeof product.safety === "string") product.safety = cleanCopy(product.safety);
  if (typeof product.materials === "string") product.materials = cleanCopy(product.materials);
  if (Array.isArray(product.features)) {
    product.features = product.features.map(cleanFeature).filter(Boolean);
  }
  const after = JSON.stringify({
    description: product.description,
    shortDescription: product.shortDescription,
    features: product.features,
    safety: product.safety,
    materials: product.materials,
  });
  if (before !== after) changed += 1;
}

await writeFile(FILE, `${JSON.stringify(products, null, 2)}\n`);
console.log(`Cleaned supplier wording on ${changed} products.`);
