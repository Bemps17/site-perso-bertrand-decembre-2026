import type { MetadataRoute } from "next";
import { INDEXABLE } from "@/lib/en-tetes";
import { ADRESSE } from "@/lib/seo";

/** Avant le lancement, les robots peuvent lire les pages pour y trouver la consigne `noindex`. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, ...(INDEXABLE && { sitemap: `${ADRESSE}/sitemap.xml` }) };
}
