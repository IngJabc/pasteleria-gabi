import { describe, expect, it } from "vitest";
import {
  buildStorefrontMetadata,
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  truncateDescription,
} from "./metadata";

describe("buildStorefrontMetadata", () => {
  it("builds canonical, Open Graph and Twitter fields for a page", () => {
    const metadata = buildStorefrontMetadata({
      title: "Nuestras tortas",
      description: "Catálogo artesanal.",
      path: "/productos",
    });

    expect(metadata.title).toBe("Nuestras tortas");
    expect(metadata.alternates).toEqual({ canonical: "/productos" });
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      locale: "es_VE",
      url: "/productos",
      siteName: SITE_NAME,
      title: `Nuestras tortas | ${SITE_NAME}`,
      description: "Catálogo artesanal.",
      images: [DEFAULT_OG_IMAGE],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: `Nuestras tortas | ${SITE_NAME}`,
      description: "Catálogo artesanal.",
      images: [{ url: "/twitter-image.jpg", alt: DEFAULT_OG_IMAGE.alt }],
    });
    expect(metadata.robots).toBeUndefined();
  });

  it("keeps an absolute title independent of the root template", () => {
    const metadata = buildStorefrontMetadata({
      title: { absolute: SITE_NAME },
      path: "/",
    });

    expect(metadata.title).toEqual({ absolute: SITE_NAME });
    expect(metadata.openGraph?.title).toBe(SITE_NAME);
    expect(metadata.twitter?.title).toBe(SITE_NAME);
    expect(metadata.description).toBe(SITE_DESCRIPTION);
  });

  it("uses a product photo for both social cards when supplied", () => {
    const image = {
      url: "https://example.supabase.co/storage/v1/object/public/product-images/1/cake.jpg",
      alt: "Imagen 1 de Torta de chocolate",
    };

    const metadata = buildStorefrontMetadata({
      title: "Torta de chocolate",
      path: "/productos/torta-de-chocolate",
      images: [image],
    });

    expect(metadata.openGraph?.images).toEqual([image]);
    expect(metadata.twitter?.images).toEqual([
      { url: image.url, alt: image.alt },
    ]);
  });

  it("marks private or missing pages as noindex without a canonical URL", () => {
    const metadata = buildStorefrontMetadata({
      title: "Producto no disponible",
      path: "/productos/desconocido",
      noIndex: true,
    });

    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.alternates).toBeUndefined();
  });
});

describe("truncateDescription", () => {
  it("returns undefined for an empty or whitespace-only description", () => {
    expect(truncateDescription("")).toBeUndefined();
    expect(truncateDescription("   \n\t ")).toBeUndefined();
  });

  it("normalizes whitespace and keeps short descriptions intact", () => {
    expect(truncateDescription("  Torta   de\nchocolate  ")).toBe(
      "Torta de chocolate",
    );
  });

  it("truncates long descriptions at a word boundary with an ellipsis", () => {
    const value = `${"palabra ".repeat(40)}final`;
    const result = truncateDescription(value);

    expect(result).toBeDefined();
    expect(result!.length).toBeLessThanOrEqual(161);
    expect(result!.endsWith("…")).toBe(true);
    expect(result!).not.toMatch(/palabr…$/);
  });
});
