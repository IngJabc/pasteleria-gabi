import {
  buildProductJsonLd,
  serializeJsonLd,
  type ProductStructuredDataInput,
} from "./structured-data";

/**
 * Renders Product JSON-LD for a catalog detail page. The value is escaped by
 * `serializeJsonLd` before it reaches inline script content.
 */
export function ProductJsonLd({
  product,
}: {
  product: ProductStructuredDataInput;
}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(buildProductJsonLd(product)),
      }}
    />
  );
}
