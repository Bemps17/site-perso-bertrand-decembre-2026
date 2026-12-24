export const CLE = "mode";

/** Placé avant la page : le choix du visiteur s'applique sans éclair de l'autre mode. */
export const SCRIPT_MODE = `try{if(localStorage.getItem("${CLE}")==="clair")document.documentElement.dataset.mode="clair"}catch{}`;
