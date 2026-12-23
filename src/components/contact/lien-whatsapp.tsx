"use client";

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
      className="inline-flex min-h-12 items-center rounded-full border border-brume/60 bg-nuit/40 px-6 font-semibold hover:border-lune"
    >
      {texte}
    </a>
  );
}
