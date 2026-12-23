import { PageOffre } from "@/components/offres/page-offre";
import { sitesWeb } from "@/content/offres";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ titre: sitesWeb.recherche, description: sitesWeb.description, chemin: "/sites-web" });

export default function SitesWeb() {
  return <PageOffre offre={sitesWeb} />;
}
