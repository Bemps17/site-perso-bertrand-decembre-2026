import { PageLegale } from "@/components/page/page-legale";
import { confidentialite as page } from "@/content/legal";
import { metadonnees } from "@/lib/seo";

export const metadata = { ...metadonnees({ ...page, chemin: "/confidentialite" }), robots: { index: false } };

export default function Confidentialite() {
  return <PageLegale {...page} />;
}
