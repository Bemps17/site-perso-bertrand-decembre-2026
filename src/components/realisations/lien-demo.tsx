"use client";

import type { ReactNode } from "react";
import { Icone } from "@/components/ui/icone";
import { travaux } from "@/content/accueil";
import { contact } from "@/content/contact";
import { mesurer } from "@/lib/mesure";

/** Ouvre le projet en vrai. Avec `ecrans`, ce sont ses captures qu'on touche, et le bouton est posé dessus. */
export function LienDemo({ href, slug, nom, ecrans }: { href: string; slug: string; nom: string; ecrans?: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" onClick={() => mesurer("demo_ouverte", { slug })} className={ecrans ? "image-lien relative" : "bouton-verre"}>
      {ecrans}
      <span className={ecrans ? "bouton-verre absolute bottom-4 left-0 bg-ombre/80 md:bottom-10 md:left-5" : "contents"}>
        {ecrans ? travaux.page : travaux.ouvrir}
        <span className="sr-only">
          {" "}: {nom}
          {contact.nouvelOnglet}
        </span>
        <Icone nom="dehors" />
      </span>
    </a>
  );
}
