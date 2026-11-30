import { SITE_NAME, absoluteUrl } from "./metadata";

/**
 * Minimal product shape needed for truthful Product structured data. It is
 * deliberately structural so the SEO feature does not depend on catalog
 * internals; the public `CatalogProduct` value is assignable as-is.
 */
export type ProductStructuredDataInput = {
  slug: string;
  name: string;
  description: string;
  priceUsd: number;
  images: Array<{ url: string; alt: string }>;
  reviewAggregate?: { reviewCount: number; averageRating: number } | null;
};

/**
 * Builds Schema.org `Product` JSON-LD from catalog data only.
 *
 * Every property below comes from a published catalog row: the name,
 * description, prices and images are the same values rendered on the page.
 * Ratings are included only when the review aggregate reports at least one
 * published review. Availability is intentionally omitted because it changes
 * per request and is not part of the public catalog row.
 */
export function buildProductJsonLd(
  product: ProductStructuredDataInput,
): Record<string, unknown> {
  const url = absoluteUrl(`/productos/${encodeURIComponent(product.slug)}`);
  const imageUrls = product.images.map((image) => image.url);

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    url,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      price: product.priceUsd.toFixed(2),
      priceCurrency: "USD",
      url,
    },
  };

  if (imageUrls.length > 0) data.image = imageUrls;

  const aggregate = product.reviewAggregate;
  if (aggregate && aggregate.reviewCount > 0 && aggregate.averageRating > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(aggregate.averageRating.toFixed(2)),
      reviewCount: aggregate.reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return data;
}

/** Serializes JSON-LD safely for inline `<script>` content. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
