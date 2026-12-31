"use client";

import { Icone } from "@/components/ui/icone";
import { contact } from "@/content/contact";
import type { Emplacement } from "@/lib/contact/valeurs";
import { mesurer } from "@/lib/mesure";

type Props = { href: string; emplacement: Emplacement; texte?: string };

export function LienWhatsapp({ href, emplacement, texte = contact.whatsapp }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={() => mesurer("whatsapp_clique", { emplacement })}
      className="bouton-verre"
    >
      <Icone nom="whatsapp" />
      {texte}
      <span className="sr-only">{contact.nouvelOnglet}</span>
    </a>
  );
}
