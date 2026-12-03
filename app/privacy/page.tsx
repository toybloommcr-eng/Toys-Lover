import type { Metadata } from "next";
import { CONTACT, SITE_NAME } from "@/lib/constants";
import { img } from "@/lib/media";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        image={img.pageContact}
        eyebrow="Legal"
        title="Privacy Policy"
        description={`How ${SITE_NAME} collects and uses your information when you shop with us.`}
      />
      <Section>
        <Container className="max-w-3xl space-y-6 text-ink-600">
          <p className="leading-relaxed">
            We collect the details you give us so we can fulfil orders and answer your questions.
            Your cart and wishlist may be kept in your browser.
          </p>
          <h2 className="heading-glow font-display text-2xl font-extrabold text-ink-900">Information We Collect</h2>
          <p className="leading-relaxed">
            We collect your name, email, phone, shipping address and order details to fulfil
            orders and answer questions. Payments are handled by Stripe; we never see or store
            full card numbers.
          </p>
          <h2 className="heading-glow font-display text-2xl font-extrabold text-ink-900">Cookies</h2>
          <p className="leading-relaxed">
            Essential cookies keep a session together. Analytics, if added later, should be
            optional and explained at first visit.
          </p>
          <h2 className="heading-glow font-display text-2xl font-extrabold text-ink-900">Your Rights</h2>
          <p className="leading-relaxed">
            You may request a copy, correction, or deletion of your data by emailing{" "}
            {CONTACT.email}. Children do not create accounts — parents shop on their behalf.
          </p>
        </Container>
      </Section>
    </>
  );
}
