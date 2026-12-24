import { PageOffre } from "@/components/offres/page-offre";
import { contenu } from "@/content/offres";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ titre: contenu.recherche, description: contenu.description, chemin: "/contenu" });

export default function Contenu() {
  return <PageOffre offre={contenu} />;
}
