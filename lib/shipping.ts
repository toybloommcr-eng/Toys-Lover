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

/** Northern Ireland (BT). Reads a Northern Ireland postage row, otherwise the owner's £15 price. */
export const NI_SHIPPING_GBP = methodPrice(["Northern Ireland", "NI"], 15);

export function isNorthernIreland(country: string, postcode: string): boolean {
  const c = country.trim().toLowerCase();
  const pc = postcode.trim().toUpperCase().replace(/\s+/g, "");
  if (c.includes("northern ireland")) return true;
  return /^BT\d/.test(pc);
}

export function isRepublicOfIreland(country: string, postcode = ""): boolean {
  if (isNorthernIreland(country, postcode)) return false;
  const c = country.trim().toLowerCase().replace(/[.]/g, "");
  const pc = postcode.trim().toUpperCase();
  if (/^[A-Z]\d{2}\s*[A-Z0-9]{4}$/i.test(pc)) return true;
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

const UK_COUNTRIES = new Set([
  "uk",
  "gb",
  "united kingdom",
  "great britain",
  "britain",
  "england",
  "scotland",
  "wales",
  "northern ireland",
]);

/** True for UK addresses, including Northern Ireland. Republic of Ireland is not the UK. */
export function isUkCountry(country: string, postcode = ""): boolean {
  if (isNorthernIreland(country, postcode)) return true;
  if (isRepublicOfIreland(country, postcode)) return false;
  const c = country.trim().toLowerCase().replace(/[.]/g, "");
  if (!c) return true;
  return UK_COUNTRIES.has(c);
}

/** Message when the address is outside the UK. Pickup in Manchester is allowed. */
export function outsideUkMessage(opts: { delivery?: string; country?: string; postcode?: string }): string | null {
  const delivery = (opts.delivery || "standard").trim().toLowerCase();
  if (delivery === "pickup" || delivery === "collection") return null;
  if (delivery === "ireland" || isRepublicOfIreland(opts.country || "", opts.postcode || "")) {
    return "We only post within the UK, including Northern Ireland. We do not ship to the Republic of Ireland.";
  }
  if (!isUkCountry(opts.country || "", opts.postcode || "")) {
    return "We only post within the UK, including Northern Ireland.";
  }
  return null;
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
  if (isNorthernIreland(country, postcode)) return NI_SHIPPING_GBP;
  return UK_SHIPPING_GBP;
}
