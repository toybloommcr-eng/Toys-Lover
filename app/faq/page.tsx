import type { Metadata } from "next";
import { faqGroups, faqs } from "@/lib/data/faqs";
import { img } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { toTitleCase } from "@/lib/utils";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Accordion } from "@/components/ui/Accordion";

export const metadata: Metadata = pageMetadata({
  path: "/faq/",
  absoluteTitle: "Toy Bloom FAQ: Delivery, Returns & Orders",
  description:
    "Answers on UK delivery (£3.99, Northern Ireland £15), 14-day returns where you pay the postage, and pickup at 45 Derby Street, Manchester.",
  image: img.heroKids2,
});

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((item) => ({
    "@type": "Question",
    name: toTitleCase(item.question),
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <PageHero
        image={img.heroKids2}
        eyebrow="Help"
        title="Questions parents actually ask."
        description="Shipping, returns, safety, age guidance, and how Pay Now deposits work with Stripe."
      />
      <Section>
        <Container className="space-y-12">
          {faqGroups.map((group) => (
            <div key={group}>
              <h2 className="heading-glow mb-4 font-display text-2xl font-extrabold text-ink-900">
                {toTitleCase(group)}
              </h2>
              <Accordion items={faqs.filter((item) => item.group === group)} />
            </div>
          ))}
        </Container>
      </Section>
    </>
  );
}
