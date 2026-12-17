import type { Metadata } from "next";
import { img } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/wishlist/",
  coreTitle: "Wishlist",
  description:
    "Toys saved in this browser at Toy Bloom, Manchester. Nothing is kept on a Toy Bloom account. UK delivery £3.99.",
  index: false,
  canonical: false,
  image: img.plush,
});

export default function WishlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
