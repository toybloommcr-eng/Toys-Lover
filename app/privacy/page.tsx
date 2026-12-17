import type { Metadata } from "next";
import { CONTACT, SITE_NAME } from "@/lib/constants";
import { img } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { CookieChoices } from "@/components/analytics/CookieConsent";

export const metadata: Metadata = pageMetadata({
  path: "/privacy/",
  coreTitle: "Privacy Policy",
  description:
    "How Toy Bloom uses your name, address and order details to fulfil orders, and how Google Analytics works only if you accept cookies.",
  image: img.pageContact,
});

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
            Essential cookies keep a session together so your cart and checkout can work.
            The shop does not wait for a cookie choice before you browse or pay.
          </p>
          <h2 className="heading-glow font-display text-2xl font-extrabold text-ink-900">Analytics</h2>
          <p className="leading-relaxed">
            {SITE_NAME} uses Google Analytics with your consent. A small banner offers
            Accept or Reject. Until you accept, Google Consent Mode keeps analytics
            storage, ad storage, ad user data and ad personalisation denied. Reject
            leaves them denied. Accept turns on analytics storage only. We do not use
            this for ads.
          </p>
          <p className="leading-relaxed">
            If you accept, Google Analytics collects which pages you open, roughly how
            you move around the site, the type of device and browser you use, and a
            general location such as country or region. It stores a cookie so later
            visits from this browser can be recognised. We use that to see which pages
            help families shop. If you have not accepted, those analytics cookies are
            not set. Google may still receive a cookieless signal that consent was denied.
          </p>
          <p className="leading-relaxed">
            Your choice is saved in this browser. Change it any time with the buttons
            below: Accept turns analytics on, and Reject turns it off and clears Google
            Analytics cookies stored here. You can also clear site data for {SITE_NAME}{" "}
            in your browser and the banner will ask again.
          </p>
          <CookieChoices />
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
