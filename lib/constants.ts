export const SITE_NAME = "Toy Bloom";

export const SITE_TAGLINE = "Play. Learn. Grow Together.";

export const SITE_DESCRIPTION =
  "Toy Bloom is a UK toy store for families — age-appropriate play, safe materials, and gifts that spark curiosity. UK shipping £3.99. Northern Ireland £15. We post only within the UK.";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://toybloom.co.uk"
).replace(/\/$/, "");

export const FREE_SHIPPING_GBP = 60;

export const CONTACT = {
  email: "toybloommcr@gmail.com",
  phone: "07308 728361",
  addressLine1: "45 Derby Street",
  city: "Manchester",
  region: "Greater Manchester",
  postcode: "M8 8HW",
  country: "United Kingdom",
  hours: "Mon–Fri 9:30–18:00, Saturday closed, Sunday 10:00–16:00",
};

export const MAPS_EMBED_SRC = `https://maps.google.com/maps?q=${encodeURIComponent(
  `${CONTACT.addressLine1}, ${CONTACT.city} ${CONTACT.postcode}, ${CONTACT.country}`,
)}&z=16&output=embed`;

export const MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${CONTACT.addressLine1}, ${CONTACT.city} ${CONTACT.postcode}`,
)}`;

export const SOCIAL = {
  facebook: "",
  instagram: "",
  youtube: "",
  whatsapp: "https://wa.me/447308728361",
  tiktok: "",
};

const BARE_SOCIAL_HOSTS = new Set([
  "facebook.com",
  "instagram.com",
  "youtube.com",
  "youtu.be",
  "tiktok.com",
  "x.com",
  "twitter.com",
]);

export function isPublicSocialHref(href: string): boolean {
  if (!href || !href.trim()) return false;
  try {
    const url = new URL(href);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (BARE_SOCIAL_HOSTS.has(host) && path === "/") return false;
    return true;
  } catch {
    return false;
  }
}

export function publicSocialLinks(): string[] {
  return Object.values(SOCIAL).filter(isPublicSocialHref);
}

export { HERO_SLIDES } from "@/lib/media";

export const AGE_RANGES = [
  "0-2 years",
  "3-5 years",
  "6-8 years",
  "9-12 years",
  "13+ years",
] as const;

export const SORT_OPTIONS = [
  { id: "popularity", label: "Popularity" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
] as const;
