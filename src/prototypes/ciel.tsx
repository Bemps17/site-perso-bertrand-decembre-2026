"use client";

import { useEffect, useRef, type RefObject } from "react";
import { amortir, lisser, suivreGestes, type Gestes } from "@/scene/gestes";
import { aube, jour } from "./shaders";
import { creerDessin, type Dessin } from "./webgl";

export type Mode = "sombre" | "clair";
export type Cadre = 1 | 2 | 3;
export type Teinte = readonly [number, number, number];

type Cadrage = { grand: number; azimut: number; horizon: number; roulis: number; focale: number; monte: number; lune: [number, number]; rayon: number; mer: number };

/** Un cadrage par maquette, pour un écran en hauteur puis en largeur. */
const CADRAGES: Record<Cadre, [Cadrage, Cadrage]> = {
  1: [
    { grand: 12, azimut: 0, horizon: 0.13, roulis: 0, focale: 1.25, monte: 0.068, lune: [0, 0.245], rayon: 0.15, mer: 0.1 },
    { grand: 19, azimut: 0, horizon: 0.1, roulis: 0, focale: 1.15, monte: 0.1, lune: [0, 0.2], rayon: 0.2, mer: 0.02 },
  ],
  2: [
    { grand: 6, azimut: -0.02, horizon: 0.09, roulis: 0.7, focale: 1.1, monte: 0.035, lune: [0.1, 0.25], rayon: 0.12, mer: -0.02 },
    { grand: 13, azimut: 0.42, horizon: -0.12, roulis: -0.75, focale: 1.05, monte: 0.09, lune: [0.52, 0.18], rayon: 0.19, mer: -0.14 },
  ],
  3: [
    { grand: 4.5, azimut: 0.13, horizon: 0.02, roulis: -0.12, focale: 1.25, monte: 0.02, lune: [0.13, 0.33], rayon: 0.07, mer: -0.05 },
    { grand: 5, azimut: -0.42, horizon: -0.3, roulis: -0.1, focale: 1.15, monte: 0.03, lune: [-0.1, 0.34], rayon: 0.09, mer: -0.26 },
  ],
};

const DUREE = 4.5;

export function Ciel({ mode, cadre, teinte, onImages }: { mode: Mode; cadre: Cadre; teinte: RefObject<Teinte>; onImages: (images: number) => void }) {
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const t = toile.current!;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tactile = matchMedia("(pointer: coarse)").matches;
    const gestes: Gestes = { x: 0, y: 0, defilement: 0, fin: 0 };
    let presence = 1;
    const lacher = suivreGestes(gestes, () => {
      presence = Math.max(0, Math.min(1, (1.05 - gestes.defilement) / 0.5));
      t.style.opacity = presence.toFixed(3);
    });
    const dessin = creerDessin(t, mode === "clair" ? jour : aube(!tactile));
    if (!dessin) return lacher;

    const d: Dessin = dessin;
    const { gl } = d;
    let resolution = Math.min(devicePixelRatio, tactile ? 1.5 : 1.75);
    let image = 0;
    let avant = 0;
    let temps = calme ? DUREE : 0;
    let x = 0, y = 0, defile = 0;
    const couleur: [number, number, number] = [...teinte.current];
    const compte = { images: 0, debut: 0, tours: 0 };

    const tailler = () => {
      const l = Math.round(t.clientWidth * resolution), h = Math.round(t.clientHeight * resolution);
      if (t.width !== l || t.height !== h) {
        t.width = l;
        t.height = h;
        gl.viewport(0, 0, l, h);
      }
    };

    function dessiner(maintenant: number) {
      if (!calme) image = requestAnimationFrame(dessiner);
      const delta = Math.min(0.1, avant ? (maintenant - avant) / 1000 : 0.016);
      avant = maintenant;
      // Rien ne se dessine derrière un menu ouvert ou hors de l'écran.
      if (presence === 0 || document.querySelector("dialog[open]")) return void (compte.debut = 0);
      temps += calme ? 0 : delta;
      x = amortir(x, gestes.x, 2.5, delta);
      y = amortir(y, gestes.y, 2.5, delta);
      defile = amortir(defile, gestes.defilement, 6, delta);
      for (const i of [0, 1, 2] as const) couleur[i] = amortir(couleur[i], teinte.current[i], 3, calme ? 9 : delta);
      tailler();

      const portrait = t.width < t.height;
      const c = CADRAGES[cadre][portrait ? 0 : 1];
      const lever = lisser(temps / DUREE);
      gl.uniform2f(d.place("uTaille"), t.width, t.height);
      gl.uniform1f(d.place("uTemps"), temps);
      gl.uniform3f(d.place("uTeinte"), ...couleur);
      if (mode === "clair") {
        gl.uniform2f(d.place("uLune"), c.lune[0] + x * 0.02, c.lune[1] - (1 - lever) * (c.lune[1] - c.mer + c.rayon) + y * 0.012 + defile * 0.2);
        gl.uniform1f(d.place("uRayon"), c.rayon);
        gl.uniform1f(d.place("uHorizon"), c.mer + defile * 0.25);
        gl.uniform1f(d.place("uRoulis"), c.roulis * 0.12);
      } else {
        const altitude = 1.09 + defile * 0.1;
        const hauteur = -0.075 - c.grand * 0.008 + lever * (0.075 + c.grand * 0.008 + c.monte) + y * 0.012 * lever + defile * 0.2;
        const elevation = -Math.acos(1 / altitude) + hauteur;
        const azimut = c.azimut + x * (portrait ? 0.06 : 0.12);
        gl.uniform3f(d.place("uSoleil"), Math.sin(azimut) * Math.cos(elevation), Math.sin(elevation), -Math.cos(azimut) * Math.cos(elevation));
        gl.uniform1f(d.place("uLever"), lisser((hauteur + 0.012 + c.grand * 0.006) / 0.04));
        gl.uniform1f(d.place("uAltitude"), altitude);
        gl.uniform1f(d.place("uHorizon"), c.horizon + defile * 0.28);
        gl.uniform1f(d.place("uFocale"), c.focale);
        gl.uniform1f(d.place("uRoulis"), c.roulis * (1 - defile * 0.5));
        gl.uniform1f(d.place("uGrand"), c.grand);
      }
      d.tracer();

      if (compte.debut === 0) Object.assign(compte, { debut: maintenant, images: 0 });
      else if (++compte.images && maintenant - compte.debut > 2000) {
        const parSeconde = Math.round((compte.images * 1000) / (maintenant - compte.debut));
        compte.debut = 0;
        // La première période compte la préparation des shaders.
        if (compte.tours++ > 0) {
          onImages(parSeconde);
          if (parSeconde < 45 && resolution > 0.8) resolution *= 0.75;
        }
      }
    }
    image = requestAnimationFrame(dessiner);
    return () => {
      cancelAnimationFrame(image);
      lacher();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [mode, cadre, teinte, onImages]);

  // Une toile neuve à chaque changement : un contexte perdu ne se reprend pas.
  return (
    <div className="p-ciel" aria-hidden="true">
      <canvas key={`${mode}${cadre}`} ref={toile} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
