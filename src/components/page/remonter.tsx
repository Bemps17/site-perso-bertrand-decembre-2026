"use client";

import type { MouseEvent } from "react";
import { Icone } from "@/components/ui/icone";
import { pied } from "@/content/site";

/** Sans JavaScript, `#top` suffit au navigateur. Avec, la page glisse, sauf si les animations sont réduites. */
export function Remonter() {
  const remonter = (e: MouseEvent) => {
    e.preventDefault();
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    // Au clavier, on repart aussi du haut.
    document.querySelector<HTMLElement>("header a")?.focus({ preventScroll: true });
  };
  return (
    <a href="#top" onClick={remonter} className="bouton-verre">
      {pied.remonter}
      <Icone nom="remonter" />
    </a>
  );
}
