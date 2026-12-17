import type { Metadata } from "next";
import { categories } from "@/lib/data/categories";
import { img } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { SquishyLane } from "@/components/home/SquishyLane";

export const metadata: Metadata = pageMetadata({
  path: "/shop/",
  coreTitle: "Shop Toys by Category",
  description:
    "Browse Toy Bloom's toy categories in Manchester, including squishies, plush and cars. UK delivery £3.99, Northern Ireland £15. UK only.",
  image: img.pageShop,
});

export default function ShopPage() {
  return (
    <>
      <PageHero
        image={img.pageShop}
        eyebrow="Aisles"
        title="Shop by category."
        description={`Browse all ${categories.length} categories. Squishies are listed first — every squeeze, dumpling and slow-rise toy is in that aisle.`}
      />
      <SquishyLane />
      <CategoryTiles title="All Categories" eyebrow={`${categories.length} aisles — squishies first`} />
    </>
  );
}
