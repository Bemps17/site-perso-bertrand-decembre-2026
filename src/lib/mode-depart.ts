export const CLE = "mode";
export const CLE_EFFETS = "effets";
export const CLE_CAMELEON = "cameleon";

/** Placé avant la page : le choix du visiteur s'applique sans éclair de l'autre mode. */
export const SCRIPT_MODE = `try{if(localStorage.getItem("${CLE}")==="clair")document.documentElement.dataset.mode="clair";if(localStorage.getItem("${CLE_EFFETS}")==="legers")document.documentElement.dataset.effets="legers";if(sessionStorage.getItem("${CLE_CAMELEON}"))document.documentElement.dataset.cameleon=""}catch{}`;
