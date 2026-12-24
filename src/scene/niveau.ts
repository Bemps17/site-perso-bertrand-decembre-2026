export type Niveau = "complet" | "allege" | "fixe";

export type Indices = {
  mouvementReduit: boolean;
  economie: boolean;
  webgl2: boolean;
  tactile: boolean;
  memoireGo: number | undefined;
};

export type Choix = { niveau: Niveau; raison: string };

export function choisirNiveau(i: Indices): Choix {
  if (i.mouvementReduit) return { niveau: "fixe", raison: "mouvement_reduit" };
  if (i.economie) return { niveau: "fixe", raison: "economie_donnees" };
  if (!i.webgl2) return { niveau: "fixe", raison: "sans_webgl2" };
  if (i.tactile) return { niveau: "allege", raison: "tactile" };
  if (i.memoireGo !== undefined && i.memoireGo <= 4) return { niveau: "allege", raison: "peu_de_memoire" };
  return { niveau: "complet", raison: "par_defaut" };
}

let carte: boolean | undefined;
/** Faux sans WebGL 2, ou quand le processeur le calcule à la place de la carte graphique : une scène animée y bloquerait la page. */
export function carteGraphique(): boolean {
  if (carte === undefined) {
    const contexte = document.createElement("canvas").getContext("webgl2");
    const infos = contexte?.getExtension("WEBGL_debug_renderer_info");
    const puce = infos ? String(contexte!.getParameter(infos.UNMASKED_RENDERER_WEBGL)) : "";
    contexte?.getExtension("WEBGL_lose_context")?.loseContext();
    carte = contexte !== null && !/swiftshader|llvmpipe|software|basic render/i.test(puce);
  }
  return carte;
}

/** Lit l'appareil. À appeler dans le navigateur, avant de télécharger la scène. */
export function lireIndices(): Indices {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  return {
    mouvementReduit: matchMedia("(prefers-reduced-motion: reduce)").matches,
    economie: nav.connection?.saveData === true,
    webgl2: carteGraphique(),
    tactile: matchMedia("(pointer: coarse)").matches,
    memoireGo: nav.deviceMemory,
  };
}

export function estNiveau(valeur: string | null): valeur is Niveau {
  return valeur === "complet" || valeur === "allege" || valeur === "fixe";
}
