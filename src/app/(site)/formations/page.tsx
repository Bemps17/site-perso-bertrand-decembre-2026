import { PageOffre } from "@/components/offres/page-offre";
import { formations } from "@/content/offres";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ titre: formations.recherche, description: formations.description, chemin: "/formations" });

export default function Formations() {
  return <PageOffre offre={formations} />;
}
