import type { MetadataRoute } from "next";
import { absoluteUrl, SITE_URL } from "@/features/seo/metadata";

/**
 * Public crawl rules. Admin, cart, checkout and private order tracking are
 * excluded; the storefront catalog and product pages stay crawlable. The
 * per-page `robots: noindex` metadata remains the authoritative control for
 * private routes.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/carrito", "/checkout", "/seguimiento"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL.origin,
  };
}
