import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT, SITE_NAME } from "@/lib/constants";
import { img } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = pageMetadata({
  path: "/about/",
  coreTitle: "About Toy Bloom Ltd",
  description:
    "Toy Bloom is a Manchester toy shop run by Toy Bloom Ltd (17511868). Visit 45 Derby Street, M8 8HW. Mon–Fri 9:30–18:00, Sat closed, Sun 10:00–16:00.",
  image: img.pageAbout,
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        image={img.pageAbout}
        eyebrow="About"
        title={`${SITE_NAME} in Manchester`}
        description="A toy shop on Derby Street, run by Toy Bloom Ltd. Come in, or we can send the parcel."
      />
      <Section>
        <Container className="max-w-3xl space-y-5 text-lg leading-relaxed text-ink-600">
          <p>
            Toy Bloom is a toy shop in Manchester, run by Toy Bloom Ltd (company number 17511868).
          </p>
          <p>
            Visit us at {CONTACT.addressLine1}, {CONTACT.city} {CONTACT.postcode}. We are open Monday
            to Friday, 9:30–18:00, closed on Saturday, and open Sunday, 10:00–16:00.
          </p>
          <p>
            We deliver across the UK, including Northern Ireland. UK standard delivery is £3.99 and
            usually takes 1–3 working days. Northern Ireland (BT postcodes) is £15. We do not deliver
            to the Republic of Ireland or outside the UK. Local pickup is available.
          </p>
          <p>
            Unused items in their original packaging can be returned within 14 days of delivery. If
            you change your mind, you pay the return postage, or you buy the return label yourself.
            If something arrives damaged or we sent the wrong item, email us within 48 hours and we
            do not charge return postage.
          </p>
          <p>
            Questions? Call{" "}
            <a className="font-semibold text-teal-700" href="tel:+447308728361">
              {CONTACT.phone}
            </a>{" "}
            or email{" "}
            <a className="font-semibold text-teal-700" href={`mailto:${CONTACT.email}`}>
              {CONTACT.email}
            </a>
            . You can also read{" "}
            <Link href="/shipping/" className="font-semibold text-teal-700">
              shipping and returns
            </Link>{" "}
            or the{" "}
            <Link href="/faq/" className="font-semibold text-teal-700">
              FAQ
            </Link>
            .
          </p>
        </Container>
      </Section>
    </>
  );
}
