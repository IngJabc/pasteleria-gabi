import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductDetail } from "@/features/catalog/components/product-detail";
import { ProductDetailSkeleton } from "@/features/catalog/components/product-detail-skeleton";
import { getActiveProductBySlug } from "@/features/catalog/queries";
import type { CatalogProduct } from "@/features/catalog/schemas";
import {
  getActiveDeliveryZones,
  getProductStock,
} from "@/features/catalog/public-data";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { listPublishedReviewsByProduct } from "@/features/reviews/queries";
import { ProductReviewsSection } from "@/features/reviews/components/product-reviews";
import {
  buildStorefrontMetadata,
  truncateDescription,
} from "@/features/seo/metadata";
import { ProductJsonLd } from "@/features/seo/product-json-ld";

const productNotFoundDescription =
  "El producto que buscas no está disponible o ya no forma parte del catálogo.";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  let product: CatalogProduct | null = null;
  try {
    const client = await createSupabaseServerClient();
    product = await getActiveProductBySlug(client, slug);
  } catch {
    product = null;
  }

  if (!product) {
    return buildStorefrontMetadata({
      title: "Producto no disponible",
      description: productNotFoundDescription,
      path: `/productos/${encodeURIComponent(slug)}`,
      noIndex: true,
    });
  }

  const image = product.images[0];
  return buildStorefrontMetadata({
    title: product.name,
    description: truncateDescription(product.description),
    path: `/productos/${encodeURIComponent(product.slug)}`,
    images: image ? [{ url: image.url, alt: image.alt }] : undefined,
  });
}

// Product detail reads request-bound Supabase/cookies; block prerendering.
export const instant = false;

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="container-page flex flex-col gap-8 py-10">
      <nav aria-label="Ruta de navegación" className="text-sm text-muted">
        <Link href="/" className="hover:text-pink hover:underline">
          Inicio
        </Link>
        <span aria-hidden="true"> / </span>
        <Link href="/productos" className="hover:text-pink hover:underline">
          Nuestras tortas
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page" className="text-ink">
          <Suspense fallback={null}>
            <SlugName params={params} />
          </Suspense>
        </span>
      </nav>

      <Suspense fallback={<ProductDetailSkeleton />}>
        <CatalogProduct params={params} />
      </Suspense>
    </main>
  );
}

async function SlugName({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <>{decodeURIComponent(slug)}</>;
}

async function CatalogProduct({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const client = await createSupabaseServerClient();
  const product = await getActiveProductBySlug(client, slug);

  if (!product) notFound();

  const [available, zones, reviews] = await Promise.all([
    getProductStock(product.id),
    getActiveDeliveryZones(),
    listPublishedReviewsByProduct(product.id),
  ]);

  return (
    <>
      <ProductJsonLd product={product} />
      <ProductDetail product={product} available={available} zones={zones} />
      <ProductReviewsSection
        productId={product.id}
        productName={product.name}
        reviews={reviews}
        aggregate={product.reviewAggregate ? { productId: product.id, reviewCount: product.reviewAggregate.reviewCount, averageRating: product.reviewAggregate.averageRating } : null}
      />
    </>
  );
}
