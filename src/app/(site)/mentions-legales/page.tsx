import { PageLegale } from "@/components/page/page-legale";
import { mentionsLegales as page } from "@/content/legal";
import { metadonnees } from "@/lib/seo";

export const metadata = { ...metadonnees({ ...page, chemin: "/mentions-legales" }), robots: { index: false } };

export default function MentionsLegales() {
  return <PageLegale {...page} />;
}
