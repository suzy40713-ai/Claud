import type { MetadataRoute } from "next";
import { CLASSES, FICHES } from "@/content/fiches";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE.url}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/fiches`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/brevet`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/bac`, changeFrequency: "weekly", priority: 0.9 },
    ...CLASSES.map((c) => ({ url: `${SITE.url}/classe/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.85 })),
    ...FICHES.map((f) => ({ url: `${SITE.url}/fiches/${f.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${SITE.url}/mentions-legales`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE.url}/confidentialite`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
