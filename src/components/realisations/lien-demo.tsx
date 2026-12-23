"use client";

import { Icone } from "@/components/ui/icone";
import { travaux } from "@/content/accueil";
import { mesurer } from "@/lib/mesure";

export function LienDemo({ href, slug, nom }: { href: string; slug: string; nom: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" onClick={() => mesurer("demo_ouverte", { slug })} className="bouton-verre">
      {travaux.ouvrir}
      <span className="sr-only"> : {nom}</span>
      <Icone nom="dehors" />
    </a>
  );
}
