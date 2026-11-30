import { describe, expect, it } from "vitest";
import {
  buildProductJsonLd,
  serializeJsonLd,
  type ProductStructuredDataInput,
} from "./structured-data";

const baseProduct: ProductStructuredDataInput = {
  slug: "torta-de-chocolate",
  name: "Torta de chocolate",
  description: "Torta artesanal de chocolate.",
  priceUsd: 12.5,
  images: [
    {
      url: "https://example.supabase.co/storage/v1/object/public/product-images/1/cake.jpg",
      alt: "Imagen 1 de Torta de chocolate",
    },
  ],
  reviewAggregate: null,
};

describe("buildProductJsonLd", () => {
  it("describes only catalog-backed Product fields", () => {
    const data = buildProductJsonLd(baseProduct);

    expect(data).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Product",
      name: "Torta de chocolate",
      description: "Torta artesanal de chocolate.",
      url: "https://pasteleria-gabi.vercel.app/productos/torta-de-chocolate",
      image: [baseProduct.images[0].url],
      brand: { "@type": "Brand", name: "Dulce Atelier" },
      offers: {
        "@type": "Offer",
        price: "12.50",
        priceCurrency: "USD",
        url: "https://pasteleria-gabi.vercel.app/productos/torta-de-chocolate",
      },
    });
    expect(data).not.toHaveProperty("aggregateRating");
    expect(data.offers).not.toHaveProperty("availability");
  });

  it("omits images when the product has none", () => {
    const data = buildProductJsonLd({ ...baseProduct, images: [] });
    expect(data).not.toHaveProperty("image");
  });

  it("includes aggregateRating only for published reviews", () => {
    const withReviews = buildProductJsonLd({
      ...baseProduct,
      reviewAggregate: { reviewCount: 3, averageRating: 4.666 },
    });
    expect(withReviews.aggregateRating).toEqual({
      "@type": "AggregateRating",
      ratingValue: 4.67,
      reviewCount: 3,
      bestRating: 5,
      worstRating: 1,
    });

    const zeroReviews = buildProductJsonLd({
      ...baseProduct,
      reviewAggregate: { reviewCount: 0, averageRating: 0 },
    });
    expect(zeroReviews).not.toHaveProperty("aggregateRating");
  });
});

describe("serializeJsonLd", () => {
  it("escapes angle brackets so data cannot close the script element", () => {
    const serialized = serializeJsonLd({
      name: "</script><script>alert('x')</script>",
    });

    expect(serialized).not.toContain("<");
    expect(serialized).toContain("\\u003c");
  });
});
