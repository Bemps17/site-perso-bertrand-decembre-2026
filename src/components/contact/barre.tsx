"use client";

import type { ReactNode } from "react";
import { usePorteVisible } from "./porte-visible";

/**
 * Barre de contact qui suit la lecture sur ordinateur, en haut à droite. Sur téléphone, la barre
 * d'onglets la remplace. Elle s'efface dès qu'une autre porte est à l'écran : jamais deux boutons pleins.
 */
export function Barre({ nom, children }: { nom: string; children: ReactNode }) {
  const montree = !usePorteVisible();
  return (
    <aside
      aria-label={nom}
      inert={!montree}
      data-barre={montree}
      className={`fixed top-6 right-6 z-10 transition-[translate,opacity] duration-300 max-md:hidden motion-reduce:transition-none ${montree ? "" : "-translate-y-[130%] opacity-0"}`}
    >
      <div className="verre rounded-[1.5rem] p-2">{children}</div>
    </aside>
  );
}
