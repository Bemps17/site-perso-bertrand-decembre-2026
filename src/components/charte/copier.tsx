"use client";

import { useState } from "react";
import { Icone } from "@/components/ui/icone";
import { charte } from "@/content/charte";

/** Un code à copier d'un toucher. La réponse s'affiche à la place de l'icône, et se lit à voix haute. */
export function Copier({ valeur, nom, className = "" }: { valeur: string; nom?: string; className?: string }) {
  const [fait, setFait] = useState(false);
  async function copier() {
    await navigator.clipboard.writeText(valeur);
    setFait(true);
    setTimeout(() => setFait(false), 1600);
  }
  return (
    <button type="button" onClick={copier} className={`inline-flex min-h-11 items-center gap-2 text-left tabular-nums ${className}`}>
      <span className="sr-only">{charte.copier} </span>
      {nom ?? valeur}
      <Icone nom={fait ? "valide" : "copier"} className="size-4 text-aube" />
      <span role="status" className="sr-only">
        {fait && charte.copie}
      </span>
    </button>
  );
}
