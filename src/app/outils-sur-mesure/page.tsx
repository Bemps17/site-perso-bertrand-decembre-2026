import { PageOffre } from "@/components/offres/page-offre";
import { outils } from "@/content/offres";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ titre: outils.recherche, description: outils.description, chemin: "/outils-sur-mesure" });

export default function OutilsSurMesure() {
  return <PageOffre offre={outils} />;
}
