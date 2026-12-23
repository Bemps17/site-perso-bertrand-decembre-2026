import type { MetadataRoute } from "next";
import { realisations } from "@/content/realisations";
import { ADRESSE } from "@/lib/seo";

export default function planDuSite(): MetadataRoute.Sitemap {
  const pages = ["", "/sites-web", "/outils-sur-mesure", "/realisations", "/a-propos", "/devis"];
  return [...pages, ...realisations.map((r) => `/realisations/${r.slug}`)].map((chemin) => ({ url: `${ADRESSE}${chemin}` }));
}
