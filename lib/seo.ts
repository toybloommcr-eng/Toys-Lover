import type { Metadata } from "next";
import type { Category, Product } from "@/lib/types";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { listingPrice, minOrderLabel, toTitleCase } from "@/lib/utils";

/** Full document titles stay at or under this before we drop the brand suffix. */
export const TITLE_LIMIT = 65;

const BRAND_SUFFIX = ` · ${SITE_NAME}`;

/**
 * Google's merchant listing values:
 * - ReturnShippingFees means the shop charges a set return-postage fee, and then
 *   returnShippingFeesAmount is required. Toy Bloom does not charge a set fee.
 * - ReturnFeesCustomerResponsibility means the customer pays the carrier, or buys
 *   the label. That is the confirmed change-of-mind rule.
 * Damaged or wrong items are a separate case: FreeReturn.
 */
export const RETURN_FEES_CUSTOMER = "https://schema.org/ReturnFeesCustomerResponsibility";
export const RETURN_FEES_FREE = "https://schema.org/FreeReturn";

export function cleanCopy(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "")
    .replace(/[\u2600-\u27BF\u2300-\u23FF\u2B00-\u2BFF\uFE0F\u200D]/g, "")
    .replace(/manchester toys telegram stock[^.]*\.?/gi, " ")
    .replace(/added from whatsapp[^.]*\.?/gi, " ")
    .replace(/dm for bulk price[^.]*\.?/gi, " ")
    .replace(/photographed from the new delivery[^.]*\.?/gi, " ")
    .replace(/the kind of bright plush us toy shops[^.]*\.?/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Strips markdown, emoji and trailing punctuation from a product name. */
export function cleanTitle(name: string): string {
  return cleanCopy(name).replace(/[\s.,;:|/\\\u2013\u2014-]+$/g, "").trim();
}

export function displayTitle(name: string): string {
  return toTitleCase(cleanTitle(name));
}

/**
 * House labels and blank/unbranded values are not a maker.
 * Real maker names are kept. ScreshaMS / Screshams are the same maker as Scrunchems.
 */
export function cleanBrand(brand: string | undefined | null): string | undefined {
  const trimmed = (brand || "").trim();
  const key = trimmed.toLowerCase().replace(/[^a-z]/g, "");
  const noBrand = new Set([
    "",
    "unbranded",
    "unbrand",
    "unbrabded",
    "unbrsanded",
    "unbraded",
    "uunbnaded",
    "nobrand",
    "toybloom",
    "toybloomwholesale",
    "toybloomimport",
    "manchestertoys",
  ]);
  if (noBrand.has(key)) return undefined;
  if (key === "screshams") return "Scrunchems";
  return trimmed;
}

export function clampDescription(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return (space >= 70 ? cut.slice(0, space) : cut).replace(/[.,;:\s]+$/g, "");
}

export function brandTitle(core: string, limit = TITLE_LIMIT): {
  metaTitle: string | { absolute: string };
  full: string;
} {
  const full = `${core}${BRAND_SUFFIX}`;
  if (full.length <= limit) return { metaTitle: core, full };
  return { metaTitle: { absolute: core }, full: core };
}

type PageMetaOptions = {
  path: string;
  description: string;
  coreTitle?: string;
  absoluteTitle?: string;
  /** When false, the page is noindex,follow and has no canonical. */
  index?: boolean;
  /** noindex pages that should still name themselves (brands, empty categories). */
  canonical?: boolean;
  ogType?: "website" | "article";
  image?: string;
};

export function pageMetadata(options: PageMetaOptions): Metadata {
  const titled = options.absoluteTitle
    ? { metaTitle: { absolute: options.absoluteTitle } as const, full: options.absoluteTitle }
    : brandTitle(options.coreTitle || SITE_NAME);
  const description = clampDescription(options.description);
  const index = options.index !== false;
  const withCanonical = options.canonical !== false && (index || options.canonical === true);
  const images = options.image ? [{ url: options.image, alt: titled.full }] : undefined;
  return {
    title: titled.metaTitle,
    description,
    ...(withCanonical ? { alternates: { canonical: options.path } } : {}),
    ...(index
      ? {}
      : {
          robots: {
            index: false,
            follow: true,
            googleBot: { index: false, follow: true },
          },
        }),
    openGraph: {
      type: options.ogType || "website",
      title: titled.full,
      description,
      url: options.path,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: titled.full,
      description,
      ...(options.image ? { images: [options.image] } : {}),
    },
  };
}

export function categoryTitle(name: string): { metaTitle: string | { absolute: string }; full: string } {
  const withShop = `${name} | UK Toy Shop`;
  if (`${withShop}${BRAND_SUFFIX}`.length <= TITLE_LIMIT) return brandTitle(withShop);
  return brandTitle(name);
}

export function categoryDescription(category: Category, count: number): string {
  const base = `Shop ${category.name} at Toy Bloom, Manchester. ${count} products. UK delivery £3.99, Northern Ireland £15; UK only.`;
  const own = cleanCopy(category.description || "");
  const meaningful = own.length >= 40 && own.toLowerCase() !== category.name.toLowerCase();
  return clampDescription(meaningful ? `${own} ${base}` : base);
}

export function productPriceText(product: Product): string {
  const price = listingPrice(product);
  return price.ask ? "Price on request" : price.text;
}

export function productGeneratedDescription(product: Product): string {
  const name = displayTitle(product.name);
  return `${name} from Toy Bloom, Manchester. ${productPriceText(product)}. ${minOrderLabel(product)}. UK delivery £3.99, Northern Ireland £15.`;
}

export function productMetaDescription(product: Product): string {
  const cleaned = cleanCopy(product.description || "");
  const source = cleaned.length >= 70 ? cleaned : productGeneratedDescription(product);
  return clampDescription(source);
}

export function productJsonLdDescription(product: Product): string {
  const cleaned = cleanCopy(product.description || "");
  return cleaned || productGeneratedDescription(product);
}

export type Crumb = { name: string; href: string };

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.href.startsWith("http") ? item.href : `${SITE_URL}${item.href}`,
    })),
  };
}

export function categoryCrumbs(category: Category, parent?: Category): Crumb[] {
  const crumbs: Crumb[] = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop/" },
  ];
  if (category.parentSlug === "squishies") {
    crumbs.push({ name: parent?.name || "Squishies", href: "/shop/squishies/" });
  }
  crumbs.push({ name: category.name, href: `/shop/${category.slug}/` });
  return crumbs;
}

export function productCrumbs(product: Product, category?: Category): Crumb[] {
  const name = displayTitle(product.name);
  const crumbs: Crumb[] = [{ name: "Home", href: "/" }];
  if (category?.parentSlug === "squishies") {
    crumbs.push({ name: "Squishies", href: "/shop/squishies/" });
    crumbs.push({ name: category.name, href: `/shop/${category.slug}/` });
  } else if (category) {
    crumbs.push({ name: category.name, href: `/shop/${category.slug}/` });
  }
  crumbs.push({ name, href: `/product/${product.slug}/` });
  return crumbs;
}

/** Offer shipping and returns. Northern Ireland stays in the visible copy: schema.org cannot single out BT postcodes inside GB. */
export function merchantOfferExtras() {
  return {
    shippingDetails: [
      {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: 3.99, currency: "GBP" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "GB" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
        },
      },
    ],
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "GB",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 14,
      returnMethod: "https://schema.org/ReturnByMail",
      returnFees: RETURN_FEES_CUSTOMER,
      customerRemorseReturnFees: RETURN_FEES_CUSTOMER,
      itemDefectReturnFees: RETURN_FEES_FREE,
      merchantReturnLink: `${SITE_URL}/shipping/`,
    },
  };
}

export function productJsonLd(product: Product, category?: Category) {
  const name = displayTitle(product.name);
  const url = `${SITE_URL}/product/${product.slug}/`;
  const brand = cleanBrand(product.brand);
  const price = listingPrice(product);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name,
    image: product.images.map((src) => (src.startsWith("http") ? src : `${SITE_URL}${src}`)),
    description: productJsonLdDescription(product),
    sku: product.sku || product.slug,
    ...(category ? { category: category.name } : {}),
    ...(brand ? { brand: { "@type": "Brand", name: brand } } : {}),
  };
  if (!price.ask && price.amount != null && Number.isFinite(price.amount)) {
    data.offers = {
      "@type": "Offer",
      url,
      priceCurrency: "GBP",
      price: price.amount.toFixed(2),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#organization` },
      ...merchantOfferExtras(),
    };
  }
  return data;
}
