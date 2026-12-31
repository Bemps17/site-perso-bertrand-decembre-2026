import type { MouseEvent } from "react";

/** Un bouton pendant l'envoi : il ne repart pas deux fois, mais garde la main au clavier, ce que `disabled` lui ferait perdre. */
export const occuper = (enCours: boolean) => ({
  "aria-disabled": enCours,
  "aria-busy": enCours,
  onClick: (e: MouseEvent) => {
    if (enCours) e.preventDefault();
  },
});
