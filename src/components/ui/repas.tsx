"use client";

import { useEffect, useState, type ReactNode } from "react";
import { pied } from "@/content/site";

/** Durée de la scène, la même que `--repas` dans `repas.css`. */
const DUREE = 5600;

/** Au toucher, le caméléon du pied de page attrape le logo avec sa langue et l'avale, puis le rend. */
export function Repas({ children }: { children: ReactNode }) {
  const [mange, setMange] = useState(false);

  useEffect(() => {
    if (!mange) return;
    const fin = setTimeout(() => setMange(false), DUREE);
    return () => clearTimeout(fin);
  }, [mange]);

  return (
    <button type="button" className="repas" aria-label={pied.nourrir} data-mange={mange || undefined} onClick={() => setMange(true)}>
      {children}
    </button>
  );
}
