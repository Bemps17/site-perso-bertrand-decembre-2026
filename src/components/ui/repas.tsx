"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { pied } from "@/content/site";

/** Au toucher, le caméléon du pied de page attrape le logo avec sa langue et l'avale, puis le rend. */
export function Repas({ children }: { children: ReactNode }) {
  const bouton = useRef<HTMLButtonElement>(null);
  const [mange, setMange] = useState(false);

  useEffect(() => {
    if (!mange) return;
    let fini = false, arreter = () => {};
    import("./repas-scene")
      .then(({ jouer }) => {
        if (!fini) arreter = jouer(bouton.current!, () => setMange(false));
      })
      .catch(() => setMange(false));
    return () => {
      fini = true;
      arreter();
    };
  }, [mange]);

  return (
    <button ref={bouton} type="button" className="repas" aria-label={pied.nourrir} data-mange={mange || undefined} onClick={() => setMange(true)}>
      {children}
    </button>
  );
}
