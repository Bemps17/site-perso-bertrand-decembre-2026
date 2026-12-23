import { lienWhatsapp } from "@/lib/contact/whatsapp";
import type { Emplacement } from "@/lib/contact/valeurs";
import { EtreRappele } from "./etre-rappele";
import { LienWhatsapp } from "./lien-whatsapp";

/** Les deux premières portes de contact, côte à côte. */
export function Contact({ emplacement }: { emplacement: Emplacement }) {
  const whatsapp = lienWhatsapp();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <EtreRappele emplacement={emplacement} whatsapp={whatsapp} />
      {whatsapp && <LienWhatsapp href={whatsapp} emplacement={emplacement} />}
    </div>
  );
}
