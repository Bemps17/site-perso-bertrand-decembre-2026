import { PageOffre } from "@/components/offres/page-offre";
import { identite } from "@/content/offres";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ titre: identite.recherche, description: identite.description, chemin: "/identite-visuelle" });

export default function IdentiteVisuelle() {
  return <PageOffre offre={identite} />;
}
