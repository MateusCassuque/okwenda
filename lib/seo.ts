import type { Metadata } from "next";

/**
 * URL público do site. Configure NEXT_PUBLIC_SITE_URL em produção
 * (ex.: https://www.oseu-dominio.ao) para que canonical, sitemap e Open Graph
 * apontem para o domínio real.
 */
export function getSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
  try {
    return new URL(raw).origin;
  } catch {
    return "http://localhost:3000";
  }
}

export function absoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  const base = getSiteUrl();
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  noIndex?: boolean;
  /** Se true, o título não recebe o template "| Okwenda" (use em páginas como a Home). */
  absoluteTitle?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  image = "/images/og-okwenda.jpg",
  noIndex = false,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "pt_PT",
      url,
      siteName: "Okwenda — Agência de Turismo",
      title,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: "Okwenda — Agência de Turismo" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
