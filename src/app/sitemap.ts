import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { listActiveProducts } from "@/features/catalog/queries";
import { absoluteUrl } from "@/features/seo/metadata";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";

/**
 * Sitemap limited to public storefront routes: home, the catalog and every
 * active product detail page. Admin, cart, checkout and private tracking are
 * intentionally excluded. The route renders per request so newly published or
 * deactivated products are reflected without a redeploy; when the catalog is
 * unavailable it still returns the static public routes instead of failing.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  let productEntries: MetadataRoute.Sitemap = [];
  try {
    const client = await createSupabaseServerClient();
    const products = await listActiveProducts(client);
    productEntries = products.map((product) => ({
      url: absoluteUrl(`/productos/${encodeURIComponent(product.slug)}`),
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch {
    productEntries = [];
  }

  return [
    {
      url: absoluteUrl("/"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/productos"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...productEntries,
  ];
}
