import type { MetadataRoute } from "next";
import { lireRealisations } from "@/content/realisations/lire";
import { ADRESSE } from "@/lib/seo";

export default async function planDuSite(): Promise<MetadataRoute.Sitemap> {
  const { toutes } = await lireRealisations();
  const pages = ["", "/sites-web", "/outils-sur-mesure", "/realisations", "/a-propos", "/devis"];
  return [...pages, ...toutes.map((r) => `/realisations/${r.slug}`)].map((chemin) => ({ url: `${ADRESSE}${chemin}` }));
}
