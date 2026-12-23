import { PageSimple } from "@/components/page/page-simple";
import { FormulaireDevis } from "@/components/devis/formulaire-devis";
import { devis } from "@/content/devis";
import { metadonnees } from "@/lib/seo";
import { lienWhatsapp } from "@/lib/contact/whatsapp";

export const metadata = metadonnees({ ...devis, chemin: "/devis" });

export default function PageDevis() {
  return (
    <PageSimple invitation={false}>
      <div className="mx-auto max-w-2xl pb-28">
        <h1 className="titre-section">{devis.titre}</h1>
        <p className="mt-5 text-xl text-pretty">{devis.texte}</p>
        <FormulaireDevis whatsapp={lienWhatsapp()} />
      </div>
    </PageSimple>
  );
}
