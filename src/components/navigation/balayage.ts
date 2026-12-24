import { useRef, type PointerEvent } from "react";

const SEUIL = 10;

/**
 * Balayer sur le côté dégage la fenêtre : elle suit le doigt, puis part ou revient.
 * Les gestes verticaux restent au défilement (`touch-action: pan-y` sur la fenêtre).
 */
export function useBalayage(partir: () => void) {
  const geste = useRef<{ x: number; y: number; t: number; dx: number; vitesse: number; tient: boolean } | null>(null);

  const finir = (e: PointerEvent<HTMLDialogElement>, annule: boolean) => {
    const g = geste.current;
    geste.current = null;
    if (!g?.tient) return;
    const fenetre = e.currentTarget;
    const large = fenetre.clientWidth;
    const part = !annule && (Math.abs(g.dx) > large * 0.3 || (Math.abs(g.vitesse) > 0.45 && g.vitesse * g.dx > 0));
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vers = part ? `translateX(${Math.sign(g.dx) * 105}%)` : "none";
    const anime = fenetre.animate([{ transform: `translateX(${g.dx}px)` }, { transform: vers }], {
      duration: calme ? 0 : part ? 200 : 320,
      easing: part ? "ease-out" : "cubic-bezier(0.2, 1.2, 0.4, 1)",
      fill: "forwards",
    });
    anime.onfinish = () => {
      if (part) partir();
      fenetre.style.transform = "";
      anime.cancel();
    };
  };

  return {
    onPointerDown(e: PointerEvent<HTMLDialogElement>) {
      // La fenêtre de contact s'ouvre par-dessus, à l'intérieur : elle garde ses propres gestes.
      if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest("dialog") !== e.currentTarget || innerWidth >= 1024) return;
      geste.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, vitesse: 0, tient: false };
    },
    onPointerMove(e: PointerEvent<HTMLDialogElement>) {
      const g = geste.current;
      if (!g) return;
      const dx = e.clientX - g.x;
      if (!g.tient) {
        if (Math.abs(e.clientY - g.y) > SEUIL && Math.abs(dx) < SEUIL) geste.current = null;
        if (Math.abs(dx) < SEUIL) return;
        g.tient = true;
        // Le doigt relevé ne touchera pas le lien où il s'est posé.
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      g.vitesse = (dx - g.dx) / Math.max(1, e.timeStamp - g.t);
      g.t = e.timeStamp;
      g.dx = dx;
      e.currentTarget.style.transform = `translateX(${dx}px)`;
    },
    onPointerUp: (e: PointerEvent<HTMLDialogElement>) => finir(e, false),
    onPointerCancel: (e: PointerEvent<HTMLDialogElement>) => finir(e, true),
  };
}
