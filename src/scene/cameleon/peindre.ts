import { decor } from "../decor";
import { amortir, lisser, type Gestes } from "../gestes";
import type { Dessin } from "../webgl";

const DUREE_POSE = 1.7;

/** Anime la peau et l'œil. `ouvert()` dit si la peau se pose ou s'en va ; `onPose` prévient quand c'est fini. */
export function creerPeau(dessin: Dessin, gestes: Gestes, arret: boolean, ouvert: () => boolean, onPose: (posee: boolean) => void) {
  const { gl, place, tracer } = dessin;
  const toile = gl.canvas as HTMLCanvasElement;
  const e = { temps: 3, eveil: arret ? 1 : 0, x: 0, y: 0, posee: undefined as boolean | undefined };
  const teinte = [...decor.teinte] as [number, number, number];

  return function peindre(brut: number) {
    const delta = Math.min(brut, 0.05);
    const l = toile.clientWidth, h = toile.clientHeight, k = toile.width / l;
    const portrait = l < h;
    if (!arret) {
      e.temps += delta;
      // En temps réel : sur une machine lente, la pose saute des étapes mais ne traîne pas.
      const reel = Math.min(brut, 0.5);
      e.eveil = Math.min(1, Math.max(0, e.eveil + (ouvert() ? reel : -reel * 1.6) / DUREE_POSE));
    }
    const fini = e.eveil === (ouvert() || arret ? 1 : 0) ? e.eveil === 1 : undefined;
    if (fini !== e.posee) {
      e.posee = fini;
      if (fini !== undefined) onPose(fini);
    }
    for (const i of [0, 1, 2] as const) teinte[i] = amortir(teinte[i], decor.teinte[i], 3, arret ? 9 : delta);

    const rayon = decor.rayon * (portrait ? 0.86 : 1);
    const oeil = [decor.x ?? (portrait ? l / 2 + h * 0.15 : l / 2 - h * 0.5), Math.min(decor.y ?? h * 0.4, (decor.vitrine ?? Infinity) - rayon * 1.2)] as const;
    // Il suit le doigt ou la souris. Sans eux, il regarde ailleurs par à-coups, comme le vrai.
    const libre = gestes.x === 0 && gestes.y === 0;
    const coup = Math.floor(e.temps / 1.7);
    const vise = libre
      ? [Math.sin(coup * 2.4), Math.cos(coup * 1.7) * 0.7]
      : [(((gestes.x + 1) / 2) * l - oeil[0]) / (l * 0.35), (((1 - gestes.y) / 2) * h - oeil[1]) / (h * 0.3)];
    const norme = Math.max(1, Math.hypot(vise[0]!, vise[1]!));
    e.x = amortir(e.x, vise[0]! / norme, 9, arret ? 0 : delta);
    e.y = amortir(e.y, vise[1]! / norme, 9, arret ? 0 : delta);
    const clin = Math.abs((e.temps % 5.3) - 5) / 0.16;

    gl.uniform2f(place("uTaille"), toile.width, toile.height);
    gl.uniform1f(place("uTemps"), e.temps);
    gl.uniform1f(place("uEcaille"), (portrait ? 17 : 23) * k);
    gl.uniform2f(place("uOeil"), oeil[0] * k, oeil[1] * k);
    gl.uniform1f(place("uRayon"), rayon * k);
    gl.uniform2f(place("uRegard"), e.x, e.y);
    gl.uniform1f(place("uPaupiere"), arret ? 1 : lisser(clin) * lisser(e.eveil * 2.5));
    gl.uniform1f(place("uEveil"), e.eveil);
    gl.uniform4f(place("uTexte"), decor.texte[0] * k, decor.texte[1] * k, decor.texte[2] * k, decor.texte[3] * k);
    gl.uniform2f(place("uDoigt"), libre ? -9999 : ((gestes.x + 1) / 2) * l * k, ((1 - gestes.y) / 2) * h * k);
    gl.uniform3f(place("uTeinte"), ...teinte);
    tracer();
  };
}
