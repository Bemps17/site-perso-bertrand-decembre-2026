"use client";

import { useEffect, useSyncExternalStore } from "react";
import { CLE, CLE_EFFETS, CLE_MENU } from "./mode-depart";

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

/** Le mode caméléon : une surprise du premier écran, le temps de la visite. */
export function useCameleon(): boolean {
  return useSyncExternalStore(suivre, lireCameleon, () => false);
}

export function basculerCameleon() {
  document.documentElement.toggleAttribute("data-cameleon", !lireCameleon());
  dispatchEvent(new Event("mode"));
}

/** Accorde la barre du navigateur au mode choisi. */
export function useCouleurNavigateur(mode: Mode) {
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COULEURS[mode]);
  }, [mode]);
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

const lireMenu = () => document.documentElement.dataset.menu === "hologramme";

/** Le menu du téléphone à l'essai : mur de néons, ou mur d'hologramme. À retirer quand Bertrand aura choisi. */
export function useMenuHologramme(): boolean {
  return useSyncExternalStore(suivre, lireMenu, () => false);
}

export function choisirMenu(hologramme: boolean) {
  const menu = hologramme ? "hologramme" : "neons";
  document.documentElement.dataset.menu = menu;
  retenir(CLE_MENU, menu);
}
