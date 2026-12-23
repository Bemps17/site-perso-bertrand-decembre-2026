import { jsonSur } from "@/lib/seo";

export function DonneesStructurees({ donnees }: { donnees: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonSur(donnees) }} />;
}
