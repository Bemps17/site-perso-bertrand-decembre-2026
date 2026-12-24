import { PageOffre } from "@/components/offres/page-offre";
import { aide } from "@/content/offres";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ titre: aide.recherche, description: aide.description, chemin: "/coup-de-main" });

export default function CoupDeMain() {
  return <PageOffre offre={aide} />;
}
