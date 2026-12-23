export type Niveau = "complet" | "allege" | "fixe";

export type Indices = {
  mouvementReduit: boolean;
  economie: boolean;
  webgl2: boolean;
  tactile: boolean;
  memoireGo: number | undefined;
};

export function choisirNiveau(i: Indices): Niveau {
  if (i.mouvementReduit || i.economie || !i.webgl2) return "fixe";
  if (i.tactile || (i.memoireGo !== undefined && i.memoireGo <= 4)) return "allege";
  return "complet";
}

/** Lit l'appareil. À appeler dans le navigateur, avant de télécharger three. */
export function lireIndices(): Indices {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  const contexte = document.createElement("canvas").getContext("webgl2");
  contexte?.getExtension("WEBGL_lose_context")?.loseContext();
  return {
    mouvementReduit: matchMedia("(prefers-reduced-motion: reduce)").matches,
    economie: nav.connection?.saveData === true,
    webgl2: contexte !== null,
    tactile: matchMedia("(pointer: coarse)").matches,
    memoireGo: nav.deviceMemory,
  };
}

export function estNiveau(valeur: string | null): valeur is Niveau {
  return valeur === "complet" || valeur === "allege" || valeur === "fixe";
}
