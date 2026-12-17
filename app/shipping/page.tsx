import type { Metadata } from "next";
import { CONTACT, SITE_NAME } from "@/lib/constants";
import { img } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = pageMetadata({
  path: "/shipping/",
  coreTitle: "UK Delivery & Returns",
  description:
    "UK delivery from Toy Bloom is £3.99 and takes 1–3 working days. Northern Ireland is £15. Change-of-mind returns within 14 days: you pay the return postage.",
  image: img.pageShop,
});

export default function ShippingPage() {
  return (
    <>
      <PageHero
        image={img.pageShop}
        eyebrow="Policies"
        title="Shipping & returns, written in plain language."
        description={`${SITE_NAME} packs from ${CONTACT.addressLine1}, ${CONTACT.city}. Here is exactly what happens after you click “place order.”`}
      />
      <Section>
        <Container className="prose-custom max-w-3xl space-y-8 text-ink-600">
          <section>
            <h2 className="heading-glow font-display text-2xl font-extrabold text-ink-900">Shipping</h2>
            <p className="mt-3 leading-relaxed">
              Most UK orders leave within one working day. Delivery across the United Kingdom is
              typically 1–3 working days. UK standard shipping is £3.99. Northern Ireland (BT
              postcodes) is £15. We post only within the UK, including Northern Ireland. We do not
              ship to the Republic of Ireland or anywhere outside the UK. You will receive a tracking note.
            </p>
            <p className="mt-3 leading-relaxed">
              Local pickup is available at {CONTACT.addressLine1}, {CONTACT.city} {CONTACT.postcode}.
              We will email when the bag is ready.
            </p>
          </section>
          <section>
            <h2 className="heading-glow font-display text-2xl font-extrabold text-ink-900">Returns</h2>
            <p className="mt-3 leading-relaxed">
              Unused items in their original packaging can be returned within 14 days of delivery.
              If you change your mind, you pay the return postage, or you buy the return label
              yourself. Toys that have been played with cannot be restocked for hygiene and safety —
              except when we sent the wrong item or something arrived damaged.
            </p>
            <p className="mt-3 leading-relaxed">
              For a damaged or wrong item, email {CONTACT.email} within 48 hours of delivery. We
              arrange a replacement or refund, and we do not charge return postage for our mistake.
            </p>
          </section>
          <section>
            <h2 className="heading-glow font-display text-2xl font-extrabold text-ink-900">Gifts</h2>
            <p className="mt-3 leading-relaxed">
              We can hide prices on packing slips and add a short note. Tell us in checkout
              comments so the surprise stays intact.
            </p>
          </section>
        </Container>
      </Section>
    </>
  );
}
