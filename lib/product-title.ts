import type { Product } from "@/lib/types";
import { products } from "@/lib/data/products";
import { getCategory } from "@/lib/data/categories";
import { displayTitle } from "@/lib/seo";
import { minOrderLabel } from "@/lib/utils";

function titleKey(name: string) {
  return displayTitle(name).toLowerCase();
}

function distinguisher(product: Product, peers: Product[]): string {
  const bits: string[] = [];
  const categories = new Set(peers.map((item) => item.categorySlug));
  if (categories.size > 1) {
    bits.push(getCategory(product.categorySlug)?.name || product.categorySlug);
  }
  const moqs = new Set(peers.map((item) => minOrderLabel(item)));
  if (moqs.size > 1) bits.push(minOrderLabel(product));
  return bits.join(", ");
}

/**
 * Unique document title for a product page.
 * The on-page product name is left unchanged, including branded names.
 */
export function productSeoTitle(product: Product): string {
  const base = displayTitle(product.name);
  const peers = products.filter((item) => titleKey(item.name) === titleKey(product.name));
  if (peers.length < 2) return base;

  const label = distinguisher(product, peers);
  const candidate = label ? `${base} (${label})` : base;
  return product.sku ? `${candidate} · ${product.sku}` : `${candidate} · ${product.slug}`;
}
