import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import {
  CONTACT,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  publicSocialLinks,
} from "@/lib/constants";
import { Providers } from "@/lib/context/Providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChristmasTheme } from "@/components/home/ChristmasTheme";
import { CookieBanner } from "@/components/analytics/CookieConsent";
import { consentBootstrapScript, GOOGLE_SITE_VERIFICATION } from "@/lib/analytics";
import { optimizedSrc } from "@/lib/responsive-image";
import "./globals.css";

// Latin files from Google Fonts, kept in the repo so the build does not depend on
// the Google CSS URL format. Licences: fonts/OFL-Fredoka.txt and fonts/OFL-Nunito.txt.
const fredoka = localFont({
  src: "../fonts/fredoka-latin.woff2",
  weight: "600 700",
  display: "swap",
  variable: "--font-display",
});

const nunito = localFont({
  src: "../fonts/nunito-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-body",
});

export const viewport: Viewport = {
  themeColor: "#F25C38",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "UK toys",
    "toy shop",
    "educational toys",
    "STEM toys",
    "gifts for kids",
    "Toy Bloom",
    "Manchester toys",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "shopping",
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: optimizedSrc("/images/home/home-hero-child.jpg", 1200),
        width: 1200,
        height: 900,
        alt: `${SITE_NAME} — toys for happy kids`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [optimizedSrc("/images/home/home-hero-child.jpg", 1200)],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [{ url: optimizedSrc("/images/logo-bloom.jpg", 400), type: "image/webp" }],
    apple: [{ url: optimizedSrc("/images/logo-bloom.jpg", 400), type: "image/webp" }],
  },
  manifest: "/manifest.webmanifest",
  verification: {
    google: GOOGLE_SITE_VERIFICATION,
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["ToyStore", "OnlineStore"],
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      legalName: "Toy Bloom Ltd",
      identifier: {
        "@type": "PropertyValue",
        propertyID: "UK Company Number",
        value: "17511868",
      },
      url: SITE_URL,
      logo: `${SITE_URL}${optimizedSrc("/images/logo-bloom.jpg", 400)}`,
      email: CONTACT.email,
      telephone: "+44 7308 728361",
      address: {
        "@type": "PostalAddress",
        streetAddress: CONTACT.addressLine1,
        addressLocality: CONTACT.city,
        addressRegion: CONTACT.region,
        postalCode: CONTACT.postcode,
        addressCountry: "GB",
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "09:30",
          closes: "18:00",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: "Sunday",
          opens: "10:00",
          closes: "16:00",
        },
      ],
      areaServed: { "@type": "Country", name: "United Kingdom" },
      currenciesAccepted: "GBP",
      sameAs: publicSocialLinks(),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en-GB",
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${fredoka.variable} ${nunito.variable}`}>
      <head>
        <script
          id="gtag-consent"
          dangerouslySetInnerHTML={{ __html: consentBootstrapScript() }}
        />
      </head>
      <body className="min-h-screen overflow-x-hidden bg-cream-50 font-body text-ink-700 antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-coral-500 focus:px-4 focus:py-2 focus:font-display focus:font-extrabold focus:text-white"
        >
          Skip to content
        </a>
        <Providers>
          <ChristmasTheme />
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
        <CookieBanner />
      </body>
    </html>
  );
}
