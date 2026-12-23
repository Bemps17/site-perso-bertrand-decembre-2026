import type { Metadata } from "next";
import { PageOffre } from "@/components/offres/page-offre";
import { outils } from "@/content/offres";

export const metadata: Metadata = { title: outils.recherche, description: outils.description };

export default function OutilsSurMesure() {
  return <PageOffre offre={outils} />;
}
