"use client";

import { useEffect, useState } from "react";

/** En dessous, un doigt qui tremble ne compte pas comme un changement de sens. */
const SEUIL = 10;

/** Où en est la lecture : tout en haut, en train de descendre, ou en train de remonter. */
export function useSensDefilement(): "haut" | "descend" | "remonte" {
  const [sens, setSens] = useState<"haut" | "descend" | "remonte">("haut");

  useEffect(() => {
    let repere = scrollY;
    const suivre = () => {
      const y = Math.max(0, scrollY);
      if (y < 24) {
        setSens("haut");
      } else if (Math.abs(y - repere) >= SEUIL) {
        setSens(y > repere ? "descend" : "remonte");
      } else return;
      repere = y;
    };
    suivre();
    addEventListener("scroll", suivre, { passive: true });
    return () => removeEventListener("scroll", suivre);
  }, []);

  return sens;
}
