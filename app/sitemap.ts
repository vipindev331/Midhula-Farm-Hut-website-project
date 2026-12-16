import type { MetadataRoute } from "next";
import { getProductSlugs } from "@/lib/products";

import { siteUrl as base } from "@/lib/site-url";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getProductSlugs();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/products`, changeFrequency: "daily", priority: 0.9 },
    ...slugs.map((slug) => ({ url: `${base}/products/${slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
