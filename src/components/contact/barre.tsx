"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Barre de contact qui suit la lecture, en bas sur téléphone, en haut à droite sur ordinateur.
 * Elle s'efface dès qu'une autre porte (`data-porte`) est à l'écran : jamais deux boutons pleins
 * en même temps.
 */
export function Barre({ nom, children }: { nom: string; children: ReactNode }) {
  const [montree, setMontree] = useState(false);

  useEffect(() => {
    const visibles = new Set<Element>();
    const observateur = new IntersectionObserver((entrees) => {
      for (const { target, isIntersecting } of entrees) {
        if (isIntersecting) visibles.add(target);
        else visibles.delete(target);
      }
      setMontree(visibles.size === 0);
    });
    document.querySelectorAll('[data-porte]:not([data-porte="barre_mobile"])').forEach((p) => observateur.observe(p));
    return () => observateur.disconnect();
  }, []);

  return (
    <aside
      aria-label={nom}
      inert={!montree}
      data-barre={montree}
      className={`fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-10 transition-[translate,opacity] duration-300 motion-reduce:transition-none md:top-6 md:right-6 md:bottom-auto md:left-auto ${montree ? "" : "translate-y-[130%] opacity-0 md:-translate-y-[130%]"}`}
    >
      <div className="verre rounded-[1.5rem] p-2">{children}</div>
    </aside>
  );
}
