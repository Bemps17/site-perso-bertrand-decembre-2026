import { lienWhatsapp } from "@/lib/contact/whatsapp";
import type { Emplacement } from "@/lib/contact/valeurs";
import { EtreRappele } from "./etre-rappele";
import { LienWhatsapp } from "./lien-whatsapp";

type Props = { emplacement: Emplacement; className?: string };

/** Les deux premières portes de contact, côte à côte. */
export function Contact({ emplacement, className = "flex flex-wrap items-center gap-3" }: Props) {
  const whatsapp = lienWhatsapp();
  return (
    <div className={className} data-porte={emplacement}>
      <EtreRappele emplacement={emplacement} whatsapp={whatsapp} />
      {whatsapp && <LienWhatsapp href={whatsapp} emplacement={emplacement} />}
    </div>
  );
}
