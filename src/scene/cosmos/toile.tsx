"use client";

import { useEffect, useRef } from "react";
import type { Mode } from "@/lib/mode";
import { amortir } from "../gestes";
import { creerDessin } from "../webgl";
import { cosmos } from "./shaders";

/** Part de la taille d'écran réellement dessinée : l'agrandissement fait le flou. */
const FINESSE = 0.4;
/** Un fond lent n'a pas besoin de plus : le téléphone garde ses forces pour le défilement. */
const INTERVALLE = 1000 / 30;

/** Vrai quand la scène de l'accueil, posée devant, cache tout. */
const couvert = () => document.querySelector<HTMLElement>("[data-scene]")?.style.opacity === "1.000";

export default function ToileCosmos({ mode, immobile }: { mode: Mode; immobile: boolean }) {
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const t = toile.current!;
    const dessin = creerDessin(t, cosmos);
    if (!dessin) return;
    const { gl, place, tracer } = dessin;
    let image = 0, avant = 0, temps = 7, descente = scrollY / innerHeight, lent = 0, pas = INTERVALLE;

    function peindre() {
      gl.uniform2f(place("uTaille"), t.width, t.height);
      gl.uniform1f(place("uTemps"), temps);
      gl.uniform1f(place("uDescente"), descente);
      gl.uniform1f(place("uClair"), mode === "clair" ? 1 : 0);
      tracer();
      t.dataset.peint = "";
    }
    function tour(maintenant: number) {
      image = requestAnimationFrame(tour);
      const ecoule = maintenant - avant;
      if (ecoule < pas - 4 || couvert()) return;
      // Un appareil qui peine reçoit moins d'images : le fond n'est jamais prioritaire.
      if (avant && ecoule > 60 && ecoule < 1000 && ++lent > 20) pas = 100;
      const delta = Math.min(ecoule / 1000, 0.1);
      avant = maintenant;
      temps += delta;
      descente = amortir(descente, scrollY / innerHeight, 9, delta);
      peindre();
    }
    const accorder = () => {
      cancelAnimationFrame(image);
      avant = 0;
      if (immobile) return peindre();
      if (!document.hidden && !document.querySelector("dialog[open]")) image = requestAnimationFrame(tour);
    };
    const mesureur = new ResizeObserver(() => {
      t.width = Math.max(1, Math.round(t.clientWidth * FINESSE));
      t.height = Math.max(1, Math.round(t.clientHeight * FINESSE));
      gl.viewport(0, 0, t.width, t.height);
      peindre();
      accorder();
    });
    mesureur.observe(t);
    const perdu = () => cancelAnimationFrame(image);
    t.addEventListener("webglcontextlost", perdu);
    document.addEventListener("toggle", accorder, true);
    document.addEventListener("visibilitychange", accorder);
    return () => {
      cancelAnimationFrame(image);
      mesureur.disconnect();
      t.removeEventListener("webglcontextlost", perdu);
      document.removeEventListener("toggle", accorder, true);
      document.removeEventListener("visibilitychange", accorder);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [mode, immobile]);

  return <canvas ref={toile} />;
}
