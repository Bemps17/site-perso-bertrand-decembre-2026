"use client";

import { useEffect, useSyncExternalStore } from "react";
import { CLE } from "./mode-depart";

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

/** Accorde la barre du navigateur au mode choisi. */
export function useCouleurNavigateur(mode: Mode) {
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COULEURS[mode]);
  }, [mode]);
}

export function choisirMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem(CLE, mode);
  } catch {
    // Navigation privée : le choix vaut pour cette visite.
  }
  dispatchEvent(new Event("mode"));
}
