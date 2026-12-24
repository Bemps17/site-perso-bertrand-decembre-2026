"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useCameleon, useEffetsLegers, useMode } from "@/lib/mode";
import { carteGraphique } from "../niveau";

const Toile = dynamic(() => import("./toile"), { ssr: false });

/** Le ciel d'espace derrière toutes les pages, ou la forêt en mode caméléon. Immobile si le visiteur veut moins d'animations ou des effets allégés, ou si l'appareil n'a pas de carte graphique. */
export function Fond() {
  const mode = useMode();
  const cameleon = useCameleon();
  const legers = useEffetsLegers();
  const [choix, setChoix] = useState<{ calme: boolean }>();

  useEffect(() => {
    // Après la page : ce fond ne retarde ni les textes, ni la scène de l'accueil.
    const attente = setTimeout(() => {
      const economie = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      if (!economie) setChoix({ calme: matchMedia("(prefers-reduced-motion: reduce)").matches || !(carteGraphique() || location.search.includes("niveau=")) });
    }, 300);
    return () => clearTimeout(attente);
  }, []);

  return (
    <div className="fond" aria-hidden="true">
      {/* Une toile neuve par mode : un contexte rendu ne se reprend pas. */}
      {choix && <Toile key={`${mode}${cameleon}${legers}`} mode={mode} cameleon={cameleon} immobile={choix.calme || legers} />}
    </div>
  );
}
