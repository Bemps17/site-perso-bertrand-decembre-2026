import type { Metadata } from "next";
import { PageOffre } from "@/components/offres/page-offre";
import { sitesWeb } from "@/content/offres";

export const metadata: Metadata = { title: sitesWeb.recherche, description: sitesWeb.description };

export default function SitesWeb() {
  return <PageOffre offre={sitesWeb} />;
}
