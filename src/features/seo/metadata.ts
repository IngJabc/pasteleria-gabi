import type { Metadata } from "next";

/**
 * Storefront SEO and social-sharing constants.
 *
 * `SITE_URL` is the canonical production origin. It is not read from an
 * environment variable because the repository currently documents no site-URL
 * variable; the value below is the project's verified production homepage
 * (GitHub repository homepage metadata plus a live fetch of the deployed app).
 * If the store moves to a custom domain, update it here only so canonical URLs,
 * `robots.txt` and `sitemap.xml` stay consistent.
 */
export const SITE_URL = new URL("https://pasteleria-gabi.vercel.app");

export const SITE_NAME = "Dulce Atelier";

/** Brand wording already used by the storefront (root metadata and footer). */
export const SITE_DESCRIPTION =
  "Pequeños antojos. Grandes momentos. Horneado artesanal en Barquisimeto, Venezuela.";

export const SITE_LOCALE = "es_VE";

export type SocialImage = {
  url: string;
  alt: string;
  width?: number;
  height?: number;
};

/** Generic 1200x630 social card generated from the storefront design tokens. */
export const DEFAULT_OG_IMAGE: SocialImage = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Dulce Atelier: tortas y porciones artesanales en Barquisimeto",
};

export const DEFAULT_TWITTER_IMAGE = "/twitter-image.jpg";

type StorefrontMetadataInput = {
  /** A page title; the root layout appends the `| Dulce Atelier` template. */
  title: string | { absolute: string };
  /** Falls back to the storefront description when omitted or empty. */
  description?: string;
  /** Canonical path for this page, beginning with `/`. */
  path: string;
  /** Social image override, e.g. a product photo. Defaults to the generic card. */
  images?: SocialImage[];
  noIndex?: boolean;
};

/** Resolves a root-relative path against the canonical production origin. */
export function absoluteUrl(pathname: string): string {
  return new URL(pathname, SITE_URL).toString();
}

function resolvedTitle(title: string | { absolute: string }): string {
  return typeof title === "string" ? `${title} | ${SITE_NAME}` : title.absolute;
}

/**
 * Builds the complete metadata for one indexable storefront page.
 *
 * Next.js merges metadata shallowly: a page-level `openGraph` object replaces
 * the parent one entirely. This helper therefore returns every social field a
 * page needs instead of relying on inherited fragments.
 */
export function buildStorefrontMetadata({
  title,
  description = SITE_DESCRIPTION,
  path,
  images = [DEFAULT_OG_IMAGE],
  noIndex = false,
}: StorefrontMetadataInput): Metadata {
  const socialTitle = resolvedTitle(title);
  const usesDefaultCard =
    images.length === 1 && images[0].url === DEFAULT_OG_IMAGE.url;
  const twitterImages = usesDefaultCard
    ? [{ url: DEFAULT_TWITTER_IMAGE, alt: DEFAULT_OG_IMAGE.alt }]
    : images.map((image) => ({ url: image.url, alt: image.alt }));

  return {
    title,
    description,
    ...(noIndex
      ? { robots: { index: false, follow: false } }
      : { alternates: { canonical: path } }),
    openGraph: {
      type: "website",
      locale: SITE_LOCALE,
      url: path,
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: twitterImages,
    },
  };
}

/**
 * Default Open Graph/Twitter fields for the storefront segment. Indexable pages
 * replace these with `buildStorefrontMetadata`; private pages stay `noindex`.
 */
export const DEFAULT_SOCIAL_METADATA: Metadata = {
  openGraph: {
    type: "website",
    locale: SITE_LOCALE,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ url: DEFAULT_TWITTER_IMAGE, alt: DEFAULT_OG_IMAGE.alt }],
  },
};

/**
 * Normalizes a database description into a meta-description-length string
 * without inventing content. Returns `undefined` for an empty description so
 * the caller can fall back to the storefront description.
 */
export function truncateDescription(
  value: string,
  maxLength = 160,
): string | undefined {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (!normalized) return undefined;
  if (normalized.length <= maxLength) return normalized;

  const candidate = normalized.slice(0, maxLength);
  const lastSpace = candidate.lastIndexOf(" ");
  const cut =
    lastSpace > maxLength * 0.6 ? candidate.slice(0, lastSpace) : candidate;
  return `${cut.trimEnd()}…`;
}
