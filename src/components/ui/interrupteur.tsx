"use client";

import { navigation } from "@/content/site";
import { choisirMode, useMode } from "@/lib/mode";

/** Clair ou sombre : la lune glisse, devient soleil, et le ciel change derrière elle. L'aspect vient de `html[data-mode]`. */
export function InterrupteurMode({ libelle = false }: { libelle?: boolean }) {
  const clair = useMode() === "clair";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={clair}
      aria-label={navigation.modeClair}
      onClick={() => choisirMode(clair ? "sombre" : "clair")}
      className="interrupteur"
    >
      <span className="bascule bascule-ciel" aria-hidden="true">
        <i />
      </span>
      {libelle && navigation.modeClair}
    </button>
  );
}
