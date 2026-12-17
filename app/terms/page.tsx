import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/constants";
import { img } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = pageMetadata({
  path: "/terms/",
  coreTitle: "Terms of Use",
  description:
    "Terms for browsing and ordering from Toy Bloom, the Manchester toy shop. Prices and stock can change. Payments are taken by Stripe.",
  image: img.heroToys,
});

export default function TermsPage() {
  return (
    <>
      <PageHero
        image={img.heroToys}
        eyebrow="Legal"
        title="Terms of Use"
        description="The terms that apply when you browse and order from our live shop."
      />
      <Section>
        <Container className="max-w-3xl space-y-6 text-ink-600">
          <p className="leading-relaxed">
            By browsing and ordering on {SITE_NAME}, you agree to use the site for lawful shopping.
            Prices and stock can change.
          </p>
          <h2 className="heading-glow font-display text-2xl font-extrabold text-ink-900">Orders</h2>
          <p className="leading-relaxed">
            A paid Stripe order is a real order. We may cancel a mispriced or out-of-stock order,
            and we will tell you if that happens.
          </p>
          <h2 className="heading-glow font-display text-2xl font-extrabold text-ink-900">Intellectual Property</h2>
          <p className="leading-relaxed">
            Branding, layout, original photography, and original text belong to {SITE_NAME}.
          </p>
          <h2 className="heading-glow font-display text-2xl font-extrabold text-ink-900">Limitation</h2>
          <p className="leading-relaxed">
            Always follow on-box safety guidance and supervise play as recommended. We are not
            liable for misuse outside those instructions.
          </p>
        </Container>
      </Section>
    </>
  );
}
