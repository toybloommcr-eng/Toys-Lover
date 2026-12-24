/**
 * Shopper-facing copy cleaner.
 * Removes markdown, emoji, and internal sourcing notes. Does not add facts.
 */
export function cleanCopy(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "")
    .replace(/[\u2600-\u27BF\u2300-\u23FF\u2B00-\u2BFF\uFE0F\u200D]/g, "")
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
    .replace(/\s*added from whatsapp[^.]*\.?/gi, " ")
    .replace(/\s*the kind of bright plush us toy shops[^.]*\.?/gi, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+—\s+—/g, " —")
    .replace(/^\s*[—-]\s*/, "")
    .replace(/\s+[—-]\s*$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function cleanFeature(text: string): string | null {
  const cleaned = cleanCopy(text);
  if (!cleaned) return null;
  if (/^new delivery$/i.test(cleaned)) return null;
  if (/^dm for bulk/i.test(cleaned)) return null;
  if (/whatsapp photos/i.test(cleaned)) return null;
  return cleaned;
}
