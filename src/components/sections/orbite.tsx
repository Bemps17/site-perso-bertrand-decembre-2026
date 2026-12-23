"use client";

import { useRef, type ReactNode } from "react";
import { travaux } from "@/content/accueil";

/** Liste qui se fait glisser au doigt, au clavier ou avec deux boutons. La rotation est en CSS (`ecran`). */
export function Orbite({ titre, children }: { titre: string; children: ReactNode }) {
  const piste = useRef<HTMLUListElement>(null);

  function tourner(sens: 1 | -1) {
    const liste = piste.current;
    const ecran = liste?.firstElementChild;
    if (!liste || !ecran) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    liste.scrollBy({ left: sens * ecran.clientWidth, behavior: calme ? "instant" : "smooth" });
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-5 md:px-12">
        <h2 id="travaux" className="titre-section">
          {titre}
        </h2>
        <div className="flex gap-2">
          <button type="button" className="bouton-verre w-13 px-0" onClick={() => tourner(-1)} aria-label={travaux.precedent}>
            <Chevron className="rotate-180" />
          </button>
          <button type="button" className="bouton-verre w-13 px-0" onClick={() => tourner(1)} aria-label={travaux.suivant}>
            <Chevron />
          </button>
        </div>
      </div>
      <ul
        ref={piste}
        tabIndex={0}
        aria-label={travaux.liste}
        className="orbite mt-6 flex snap-x snap-mandatory gap-[4vw] overflow-x-auto py-6"
      >
        {children}
      </ul>
    </>
  );
}

function Chevron({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`size-6 ${className ?? ""}`} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9.5 5 7 7-7 7" />
    </svg>
  );
}
