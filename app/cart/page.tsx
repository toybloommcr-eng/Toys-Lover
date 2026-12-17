import type { Metadata } from "next";
import { img } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = pageMetadata({
  path: "/cart/",
  coreTitle: "Cart",
  description:
    "Your Toy Bloom basket. Change quantities here. Nothing is billed on this page. UK delivery is £3.99, Northern Ireland £15.",
  index: false,
  canonical: false,
  image: img.heroToys,
});

export default function CartPage() {
  return (
    <>
      <PageHero
        image={img.heroToys}
        eyebrow="The bag"
        title="Check the trolley"
        description="Change quantities here. Pay is a separate, locked step — nothing is billed on this screen."
      />
      <Section>
        <Container>
          <CartView />
        </Container>
      </Section>
    </>
  );
}
