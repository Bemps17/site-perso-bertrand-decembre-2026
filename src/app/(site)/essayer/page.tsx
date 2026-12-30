import { Generateur } from "@/components/generateur/generateur";
import { PageSimple } from "@/components/page/page-simple";
import { generateur } from "@/content/generateur";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ ...generateur, chemin: "/essayer" });

export default function PageEssayer() {
  return (
    <PageSimple invitation={false}>
      <Generateur />
    </PageSimple>
  );
}
