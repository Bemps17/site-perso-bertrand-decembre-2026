"use client";

import { useEffect, useRef } from "react";
import type { Mode } from "@/lib/mode";
import { amortir, placeDesAstres } from "../gestes";
import { creerDessin, poserImage } from "../webgl";
import { cosmos } from "./cosmos";
import { foret } from "./foret";

/** Un fond lent n'a pas besoin de plus : le téléphone garde ses forces pour le défilement. */
const INTERVALLE = 1000 / 30;
const DUREE_EVEIL = 1.8;

/** L'opacité de la scène de l'accueil, posée devant : à 1, elle cache tout. */
const devant = () => Number(document.querySelector<HTMLElement>("[data-scene]")?.style.opacity ?? 0);

type Props = { mode: Mode; cameleon: boolean; immobile: boolean };

export default function ToileFond({ mode, cameleon, immobile }: Props) {
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const t = toile.current!;
    const dessin = creerDessin(t, cameleon ? foret : cosmos);
    if (!dessin) return;
    const { gl, place, tracer } = dessin;
    let image = 0, avant = 0, temps = 7, descente = scrollY / innerHeight, eveil = immobile ? 1 : 0;
    let lent = 0, pas = INTERVALLE, finesse = Math.min(devicePixelRatio, 1.5);
    let pret = false, parti = false, fige = immobile;
    const debout = matchMedia("(orientation: portrait)").matches;

    async function charger() {
      const images = cameleon
        ? { uForet: `foret/${debout ? "portrait" : "paysage"}`, uFeuilles: "foret/feuilles" }
        : mode === "clair"
          ? { uLune: "cosmos/lune", uSaturne: "cosmos/saturne", uJupiter: "cosmos/jupiter" }
          : { uNebuleuse: "cosmos/nebuleuse", uGalaxie: "cosmos/galaxie", uSaturne: "cosmos/saturne", uJupiter: "cosmos/jupiter" };
      // Un échantillonneur sans image lit l'unité 0 : la première image suffit à le remplir.
      const rapports = await Promise.all(Object.entries(images).map(([nom, fichier], i) => poserImage(dessin!, nom, `/media/${fichier}.webp`, i)));
      if (parti) return;
      if (cameleon) gl.uniform1f(place("uRapport"), rapports[0]!);
      pret = true;
      accorder();
    }

    function peindre() {
      if (!pret || gl.isContextLost()) return;
      const reste = document.documentElement.scrollHeight - innerHeight;
      gl.uniform2f(place("uTaille"), t.width, t.height);
      gl.uniform1f(place("uTemps"), temps);
      gl.uniform1f(place("uDescente"), descente);
      gl.uniform1f(place("uClair"), mode === "clair" ? 1 : 0);
      if (cameleon) {
        gl.uniform1f(place("uPage"), reste > 0 ? Math.min(1, (descente * innerHeight) / reste) : 0);
        gl.uniform1f(place("uEveil"), eveil);
        gl.uniform1f(place("uEcaille"), Math.min(0.036, 26 / t.clientHeight));
      } else {
        gl.uniform1f(place("uPlace"), placeDesAstres());
      }
      tracer();
      t.dataset.peint = "";
    }
    function tour(maintenant: number) {
      image = requestAnimationFrame(tour);
      const ecoule = maintenant - avant;
      if (ecoule < pas - 4) return;
      if (devant() === 1 && t.dataset.peint === "") {
        eveil = 1;
        return;
      }
      // Un appareil qui peine reçoit moins de détails, puis moins d'images, puis un fond immobile : la page passe d'abord.
      if (avant && ecoule > pas + 30) lent += Math.min(5, ecoule / 60);
      else lent = Math.max(0, lent - 0.25);
      if (lent > 20) {
        lent = 0;
        if (finesse > 0.6) {
          finesse *= 0.6;
          tailler();
        } else if (pas === INTERVALLE) pas = 100;
        else {
          fige = true;
          eveil = 1;
          cancelAnimationFrame(image);
        }
      }
      const delta = Math.min(ecoule / 1000, 0.1);
      avant = maintenant;
      temps += delta;
      eveil = Math.min(1, eveil + delta / DUREE_EVEIL);
      descente = amortir(descente, scrollY / innerHeight, 9, delta);
      peindre();
    }
    function accorder() {
      cancelAnimationFrame(image);
      avant = 0;
      if (!pret) return;
      if (fige) return peindre();
      if (!document.hidden && !document.querySelector("dialog[open]")) image = requestAnimationFrame(tour);
    }
    function tailler() {
      t.width = Math.max(1, Math.round(t.clientWidth * finesse));
      t.height = Math.max(1, Math.round(t.clientHeight * finesse));
      gl.viewport(0, 0, t.width, t.height);
    }
    const mesureur = new ResizeObserver(() => {
      tailler();
      peindre();
      accorder();
    });
    mesureur.observe(t);
    // Sans animation, le fond suit quand même la page, d'un coup, quand le défilement s'arrête.
    const arrete = () => {
      if (!fige) return;
      descente = scrollY / innerHeight;
      peindre();
    };
    const perdu = () => cancelAnimationFrame(image);
    t.addEventListener("webglcontextlost", perdu);
    document.addEventListener("scrollend", arrete);
    document.addEventListener("toggle", accorder, true);
    document.addEventListener("visibilitychange", accorder);
    // Une image qui n'arrive pas laisse le dégradé de la feuille de style.
    charger().catch(() => {});
    return () => {
      parti = true;
      cancelAnimationFrame(image);
      mesureur.disconnect();
      t.removeEventListener("webglcontextlost", perdu);
      document.removeEventListener("scrollend", arrete);
      document.removeEventListener("toggle", accorder, true);
      document.removeEventListener("visibilitychange", accorder);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [mode, cameleon, immobile]);

  return <canvas ref={toile} />;
}
