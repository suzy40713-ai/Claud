import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE.url}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/presse-papier`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/mentions-legales`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE.url}/confidentialite`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
