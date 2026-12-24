import type { Mode } from "@/lib/mode";
import { decor } from "./decor";
import { amortir, lisser, type Gestes } from "./gestes";
import type { Dessin } from "./webgl";

const DUREE_LEVER = 5;
const melanger = (a: number, b: number, t: number) => a + (b - a) * t;

/** Prépare la suite d'images d'un mode. `peindre(delta)` avance le temps et dessine. */
export function creerPeintre(dessin: Dessin, mode: Mode, gestes: Gestes, arret: boolean) {
  const { gl, place, tracer } = dessin;
  const e = { temps: arret ? DUREE_LEVER : 0, x: 0, y: 0, defilement: 0, fin: 0, teinte: [...decor.teinte] as [number, number, number], pose: NaN };

  return function peindre(brut: number) {
    const delta = Math.min(brut, 0.1);
    const { width: l, height: h } = gl.canvas;
    const portrait = l < h;
    e.temps += arret ? 0 : delta;
    e.x = amortir(e.x, gestes.x, 2.5, delta);
    e.y = amortir(e.y, gestes.y, 2.5, delta);
    // En bas de page, le décor revient et l'astre se couche.
    e.fin = amortir(e.fin, gestes.fin, 5, delta);
    e.defilement = amortir(e.defilement, gestes.defilement * (1 - gestes.fin), 5, delta);
    for (const i of [0, 1, 2] as const) e.teinte[i] = amortir(e.teinte[i], melanger(decor.teinte[i], 1, gestes.fin), 3, arret ? 9 : delta);

    // Hauteur de l'astre à l'écran, 0 = centre. Une page qui bouge ne le fait pas sauter.
    const pose = decor.y === undefined ? -0.1 : 0.5 - decor.y / (gl.canvas as HTMLCanvasElement).clientHeight;
    e.pose = Number.isNaN(e.pose) ? pose : amortir(e.pose, pose, 4, arret ? 9 : delta);
    const y = melanger(e.pose, portrait ? -0.1 : -0.2, e.fin);
    const lever = lisser(e.temps / DUREE_LEVER);

    gl.uniform2f(place("uTaille"), l, h);
    gl.uniform1f(place("uTemps"), e.temps);
    gl.uniform3f(place("uTeinte"), ...e.teinte);
    if (mode === "clair") {
      const rayon = portrait ? 0.066 : 0.088;
      const x = melanger(portrait ? 0.15 : -0.5, portrait ? 0.12 : 0.45, e.fin);
      const mer = y - 0.05 + e.defilement * 0.25;
      gl.uniform2f(place("uLune"), x + e.x * 0.02, y + 0.03 - (1 - lever) * 0.2 - e.fin * 0.04 + e.y * 0.012 + e.defilement * 0.2);
      gl.uniform1f(place("uRayon"), rayon);
      gl.uniform1f(place("uHorizon"), mer);
      gl.uniform1f(place("uRoulis"), -0.015);
    } else {
      const focale = portrait ? 1.25 : 1.15;
      const roulis = -0.12 * (1 - e.defilement);
      const base = melanger(portrait ? 0.13 : -0.41, portrait ? 0.1 : 0.34, e.fin);
      const azimut = base + e.x * (portrait ? 0.05 : 0.1);
      const altitude = 1.09 + e.defilement * 0.1;
      // Hauteur du soleil au-dessus de l'horizon, en radians.
      const hauteur = -0.11 + lever * 0.132 + e.y * 0.012 * lever + e.defilement * 0.2 - e.fin * 0.03;
      const elevation = -Math.acos(1 / altitude) + hauteur;
      gl.uniform3f(place("uSoleil"), Math.sin(azimut) * Math.cos(elevation), Math.sin(elevation), -Math.cos(azimut) * Math.cos(elevation));
      gl.uniform1f(place("uLever"), lisser((hauteur + 0.04) / 0.04));
      gl.uniform1f(place("uGrand"), portrait ? 4.5 : 5.5);
      gl.uniform1f(place("uAltitude"), altitude);
      gl.uniform1f(place("uFocale"), focale);
      gl.uniform1f(place("uRoulis"), roulis);
      // L'horizon penche : on le place pour qu'il passe à la bonne hauteur sous le soleil.
      gl.uniform1f(place("uHorizon"), y * Math.cos(roulis) + Math.sin(roulis) * Math.tan(base) * focale + e.defilement * 0.28);
    }
    tracer();
  };
}
