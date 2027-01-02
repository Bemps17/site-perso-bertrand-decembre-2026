"use client";

import { useState } from "react";
import { ADMIN_ESPACE } from "@/content/espace";
import { Icone } from "../icone";

type Props = { lien: string; aide: string; objet: string; message: string; telephone: string | null; email: string | null };

/** Un lien secret tout neuf : le copier, ou l'envoyer par WhatsApp ou par e-mail. */
export function Partager({ lien, aide, objet, message, telephone, email }: Props) {
  const [copie, setCopie] = useState(false);
  const texte = encodeURIComponent(message);
  return (
    <div role="status" className="grid gap-4">
      <p className="max-w-[55ch] text-lg font-semibold">{aide}</p>
      <p className="select-all text-brume [overflow-wrap:anywhere]" data-lien>{lien}</p>
      <div className="flex flex-wrap justify-end gap-3 md:justify-start">
        <button type="button" className="bouton-verre" onClick={() => navigator.clipboard.writeText(lien).then(() => setCopie(true), () => {})}>
          <Icone nom={copie ? "valide" : "copier"} />
          {copie ? ADMIN_ESPACE.copie : ADMIN_ESPACE.copier}
        </button>
        {email && (
          <a className={telephone ? "bouton-verre" : "bouton-plein"} href={`mailto:${email}?subject=${encodeURIComponent(objet)}&body=${texte}`}>
            <Icone nom="email" />
            {ADMIN_ESPACE.email}
          </a>
        )}
        {telephone && (
          <a className="bouton-plein" href={`https://wa.me/${telephone.slice(1)}?text=${texte}`} target="_blank" rel="noreferrer">
            <Icone nom="whatsapp" />
            {ADMIN_ESPACE.whatsapp}
          </a>
        )}
      </div>
    </div>
  );
}
