"use client";

import { useState } from "react";
import { Icone } from "@/components/ui/icone";
import { PAYER } from "@/content/espace";

/** Une ligne du RIB : ce qui s'affiche peut avoir des espaces, ce qui se copie non. */
export function LigneACopier({ nom, valeur, copie = valeur }: { nom: string; valeur: string; copie?: string }) {
  const [fait, setFait] = useState(false);
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(copie);
      setFait(true);
      setTimeout(() => setFait(false), 2000);
    } catch {
      // Copie refusée par le navigateur : la valeur reste à l'écran, à sélectionner.
    }
  };
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dl className="min-w-0">
        <dt className="text-brume">{nom}</dt>
        <dd className="text-lg font-semibold tabular-nums select-all [overflow-wrap:anywhere]">{valeur}</dd>
      </dl>
      <button type="button" className="bouton-verre shrink-0 px-4" aria-label={PAYER.copier(nom)} onClick={copier}>
        <Icone nom={fait ? "valide" : "copier"} className={fait ? "size-5 text-aube" : "size-5"} />
      </button>
      <span role="status" className="sr-only">{fait && PAYER.copie}</span>
    </div>
  );
}
