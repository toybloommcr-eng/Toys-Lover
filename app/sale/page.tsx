import type { Metadata } from "next";
import { getSaleProducts } from "@/lib/data/products";
import { img } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { ProductGrid } from "@/components/product/ProductGrid";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = pageMetadata({
  path: "/sale/",
  coreTitle: "Sale Toys",
  description:
    "Sale toys at Toy Bloom in Manchester. Short-run reductions on selected toys. UK delivery £3.99, Northern Ireland £15. UK addresses only.",
  image: img.pageSale,
});

export default function SalePage() {
  const deals = getSaleProducts();

  return (
    <>
      <PageHero
        image={img.pageSale}
        eyebrow="Red tickets"
        title="Pounds off. Same safety sheet."
        description="Short-run reductions. UK shipping £3.99. Northern Ireland £15. UK addresses only."
      />
      <Section>
        <Container>
          <ProductGrid products={deals} compact />
        </Container>
      </Section>
    </>
  );
}
