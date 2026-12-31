import type { MetadataRoute } from "next";
import { JOURNAL, journal } from "@/content/articles";
import { lireArticles } from "@/content/articles/lire";
import { lireRealisations } from "@/content/realisations/lire";
import { lireConfiance } from "@/lib/avis/lire";
import { ADRESSE } from "@/lib/seo";

export default async function planDuSite(): Promise<MetadataRoute.Sitemap> {
  const [{ toutes }, articles, { avis }] = await Promise.all([lireRealisations(), lireArticles(), lireConfiance()]);
  const pages = ["", "/sites-web", "/outils-sur-mesure", "/identite-visuelle", "/aide-ia", "/realisations", "/essayer", "/charte", "/a-propos", "/devis"];
  const modifie = new Map(articles.map((a) => [`/blog/${a.slug}`, a.misAJourLe ?? a.publieLe]));
  // Une page de blog vide n'a rien à faire dans Google.
  const blog = articles.length > 0 ? ["/blog", ...(articles.some((a) => a.categorie === JOURNAL) ? [journal.chemin] : []), ...articles.map((a) => `/blog/${a.slug}`)] : [];
  return [...pages, ...(avis.length > 0 ? ["/avis"] : []), ...toutes.map((r) => `/realisations/${r.slug}`), ...blog].map((chemin) => {
    // Une date seulement là où elle est vraie : Google ignore celles qui ne le sont pas.
    const lastModified = modifie.get(chemin);
    return { url: `${ADRESSE}${chemin}`, ...(lastModified && { lastModified }) };
  });
}
