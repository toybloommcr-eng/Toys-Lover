import settings from "@/data/crm/settings.json";

type ShippingMethod = { name: string; price: number; cost?: number };

const methods = ((settings as { shippingMethods?: ShippingMethod[] }).shippingMethods || []) as ShippingMethod[];

function methodPrice(names: string[], fallback: number): number {
  const hit = methods.find((m) =>
    names.some((n) => (m.name || "").trim().toLowerCase() === n.toLowerCase()),
  );
  const price = hit?.price;
  return typeof price === "number" && Number.isFinite(price) && price >= 0 ? price : fallback;
}

/** UK regular / standard delivery. Reads the dashboard Standard price. */
export const UK_SHIPPING_GBP = methodPrice(["Standard", "Regular", "UK"], 3.99);

/** Republic of Ireland. Reads the dashboard Ireland price. Northern Ireland is UK. */
export const IRELAND_SHIPPING_GBP = methodPrice(
  ["Ireland", "Republic of Ireland", "ROI"],
  10,
);

export function isNorthernIreland(country: string, postcode: string): boolean {
  const c = country.trim().toLowerCase();
  const pc = postcode.trim().toUpperCase().replace(/\s+/g, "");
  if (c.includes("northern ireland")) return true;
  return /^BT\d/.test(pc);
}

export function isRepublicOfIreland(country: string, postcode = ""): boolean {
  if (isNorthernIreland(country, postcode)) return false;
  const c = country.trim().toLowerCase().replace(/[.]/g, "");
  return (
    c === "ie" ||
    c === "irl" ||
    c === "eire" ||
    c === "éire" ||
    c.includes("republic of ireland") ||
    c === "ireland" ||
    c.endsWith(" ireland")
  );
}

export function shippingGbp(opts: {
  delivery: string;
  country?: string;
  postcode?: string;
}): number {
  const delivery = (opts.delivery || "standard").trim().toLowerCase();
  if (delivery === "pickup" || delivery === "collection") return 0;
  const country = opts.country || "";
  const postcode = opts.postcode || "";
  // Northern Ireland is UK, even if Ireland was selected.
  if (isNorthernIreland(country, postcode)) return UK_SHIPPING_GBP;
  if (delivery === "ireland" || isRepublicOfIreland(country, postcode)) {
    return IRELAND_SHIPPING_GBP;
  }
  return UK_SHIPPING_GBP;
}

/** Extra Stripe client_reference_id tags. Letters, digits, "-" and "_" only. */
export function shippingRefTag(delivery: string, country = "", postcode = ""): string[] {
  const d = (delivery || "").trim().toLowerCase();
  if (d === "pickup" || d === "collection") return ["pickup"];
  if (shippingGbp({ delivery, country, postcode }) === IRELAND_SHIPPING_GBP) return ["ireland"];
  return [];
}
