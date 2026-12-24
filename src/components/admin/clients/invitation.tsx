"use client";

import { useActionState, useState } from "react";
import { ADMIN_ESPACE } from "@/content/espace";
import { Icone } from "../icone";
import { inviterClient } from "./espace-actions";

/** Le lien secret n'existe que dans cette page : la quitter oblige à en créer un autre. */
export function Invitation({ client, telephone, email, nouveau }: { client: number; telephone: string | null; email: string | null; nouveau: boolean }) {
  const [lien, creer, enCours] = useActionState(async () => `${window.location.origin}/espace/invitation/${(await inviterClient(client)).jeton}`, "");
  const [copie, setCopie] = useState(false);
  if (!lien)
    return (
      <form action={creer}>
        {nouveau && <p className="mb-3 max-w-[50ch] text-brume">{ADMIN_ESPACE.nouveauAide}</p>}
        <button className={nouveau ? "bouton-verre" : "bouton-plein"} disabled={enCours} aria-busy={enCours}>
          <Icone nom="envoyer" />
          {nouveau ? ADMIN_ESPACE.nouveauLien : ADMIN_ESPACE.creerLien}
        </button>
      </form>
    );
  const message = encodeURIComponent(ADMIN_ESPACE.message(lien));
  return (
    <div role="status" className="grid gap-4">
      <p className="max-w-[55ch] text-lg font-semibold">{ADMIN_ESPACE.lien}</p>
      <p className="select-all text-brume [overflow-wrap:anywhere]" data-lien>{lien}</p>
      <div className="flex flex-wrap justify-end gap-3 md:justify-start">
        <button type="button" className="bouton-verre" onClick={() => navigator.clipboard.writeText(lien).then(() => setCopie(true), () => {})}>
          <Icone nom={copie ? "valide" : "copier"} />
          {copie ? ADMIN_ESPACE.copie : ADMIN_ESPACE.copier}
        </button>
        {email && (
          <a className={telephone ? "bouton-verre" : "bouton-plein"} href={`mailto:${email}?subject=${encodeURIComponent(ADMIN_ESPACE.objet)}&body=${message}`}>
            <Icone nom="email" />
            {ADMIN_ESPACE.email}
          </a>
        )}
        {telephone && (
          <a className="bouton-plein" href={`https://wa.me/${telephone.slice(1)}?text=${message}`} target="_blank" rel="noreferrer">
            <Icone nom="whatsapp" />
            {ADMIN_ESPACE.whatsapp}
          </a>
        )}
      </div>
    </div>
  );
}
