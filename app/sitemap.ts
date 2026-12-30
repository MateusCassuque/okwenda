import type { MetadataRoute } from "next";
import { getPublishedDestinations } from "@/lib/data/content";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/sobre`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/destinos`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/servicos`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/contactos`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/orcamento`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/privacidade`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/termos`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/cookies`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  try {
    const destinations = await getPublishedDestinations();
    return [
      ...staticRoutes,
      ...destinations.map((destination) => ({
        url: `${base}/destinos/${destination.slug}`,
        lastModified: new Date(destination.created_at),
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
    ];
  } catch (error) {
    console.error("[sitemap] Não foi possível listar os destinos:", error);
    return staticRoutes;
  }
}
