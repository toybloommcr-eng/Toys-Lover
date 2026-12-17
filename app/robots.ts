import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

const disallow = ["/checkout/", "/cart/", "/wishlist/"];

/** Same rules as `*`. A crawler uses only its own most specific group, so the disallows are repeated. */
const namedCrawlers = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Google-Extended",
  "ClaudeBot",
  "Claude-SearchBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: namedCrawlers, allow: "/", disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
