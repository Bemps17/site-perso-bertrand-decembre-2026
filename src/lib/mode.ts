"use client";

import { useEffect, useSyncExternalStore } from "react";
import { CLE, CLE_CAMELEON, CLE_EFFETS } from "./mode-depart";

export type Mode = "sombre" | "clair";

const COULEURS: Record<Mode, string> = { sombre: "#07060d", clair: "#dcebfa" };

const lire = (): Mode => (document.documentElement.dataset.mode === "clair" ? "clair" : "sombre");
const suivre = (prevenir: () => void) => {
  addEventListener("mode", prevenir);
  return () => removeEventListener("mode", prevenir);
};

export function useMode(): Mode {
  return useSyncExternalStore(suivre, lire, () => "sombre");
}

const lireCameleon = () => document.documentElement.dataset.cameleon !== undefined;

/** Le mode caméléon : tout le site passe en Amazonie, sur toutes les pages, le temps de la visite. */
export function useCameleon(): boolean {
  return useSyncExternalStore(suivre, lireCameleon, () => false);
}

export function basculerCameleon() {
  const actif = document.documentElement.toggleAttribute("data-cameleon");
  try {
    if (actif) sessionStorage.setItem(CLE_CAMELEON, "oui");
    else sessionStorage.removeItem(CLE_CAMELEON);
  } catch {
    // Navigation privée : le mode tient jusqu'au prochain chargement.
  }
  dispatchEvent(new Event("mode"));
}

/** Accorde la barre du navigateur au mode choisi. */
export function useCouleurNavigateur(mode: Mode) {
  const cameleon = useCameleon();
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", cameleon ? "#04140c" : COULEURS[mode]);
  }, [mode, cameleon]);
}

function retenir(cle: string, valeur: string) {
  try {
    localStorage.setItem(cle, valeur);
  } catch {
    // Navigation privée : le choix vaut pour cette visite.
  }
  dispatchEvent(new Event("mode"));
}

const lireLegers = () => document.documentElement.dataset.effets === "legers";

/** Effets allégés : une image à la place du décor animé, et plus de flou. Pour les téléphones modestes. */
export function useEffetsLegers(): boolean {
  return useSyncExternalStore(suivre, lireLegers, () => false);
}

export function basculerEffets() {
  const effets = lireLegers() ? "complets" : "legers";
  document.documentElement.dataset.effets = effets;
  retenir(CLE_EFFETS, effets);
}

export function choisirMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
  retenir(CLE, mode);
}
