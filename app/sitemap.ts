import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { categories } from "@/lib/data/categories";
import { posts } from "@/lib/data/blog";
import { getProductsByCategory, products } from "@/lib/data/products";
import type { Product } from "@/lib/types";

function latest(items: Product[]): Date | undefined {
  const times = items
    .map((product) => (product.updatedAt ? new Date(product.updatedAt).getTime() : NaN))
    .filter((time) => Number.isFinite(time));
  if (!times.length) return undefined;
  return new Date(Math.max(...times));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    "/",
    "/shop/",
    "/sale/",
    "/discover/",
    "/blog/",
    "/about/",
    "/contact/",
    "/faq/",
    "/shipping/",
    "/privacy/",
    "/terms/",
  ].map((path) => ({
    url: `${SITE_URL}${path === "/" ? "/" : path}`,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${SITE_URL}/product/${product.slug}/`,
    ...(product.updatedAt ? { lastModified: new Date(product.updatedAt) } : {}),
  }));

  const categoryRoutes: MetadataRoute.Sitemap = categories.flatMap((category) => {
    const visible = getProductsByCategory(category.slug);
    if (!visible.length) return [];
    const lastModified = latest(category.slug === "squishies" ? visible : visible);
    return [
      {
        url: `${SITE_URL}/shop/${category.slug}/`,
        ...(lastModified ? { lastModified } : {}),
      },
    ];
  });

  const blogRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}/`,
    lastModified: new Date(post.date),
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...blogRoutes];
}
