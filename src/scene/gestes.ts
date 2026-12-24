/**
 * Lus à chaque image : position du doigt ou de la souris (-1 à 1), défilement du premier écran (0 à 1)
 * et arrivée en bas de page (0 à 1), où la scène revient pour le coucher du soleil.
 */
export type Gestes = { x: number; y: number; defilement: number; fin: number };

const borner = (t: number) => Math.min(1, Math.max(0, t));

/** `onPresence` reçoit l'opacité du décor, et si l'on est sur le premier écran : il s'efface derrière les textes à lire. */
export function suivreGestes(gestes: Gestes, onPresence: (presence: number, enHaut: boolean) => void): () => void {
  const pointer = (x: number, y: number) => {
    gestes.x = (x / innerWidth) * 2 - 1;
    gestes.y = 1 - (y / innerHeight) * 2;
  };
  const souris = (e: PointerEvent) => {
    if (e.pointerType === "mouse") pointer(e.clientX, e.clientY);
  };
  const doigt = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) pointer(t.clientX, t.clientY);
  };
  const defiler = () => {
    const reste = document.documentElement.scrollHeight - innerHeight - scrollY;
    gestes.defilement = borner(scrollY / innerHeight);
    gestes.fin = borner(1 - reste / (innerHeight * 0.7));
    const arrivee = borner((0.85 - gestes.defilement) / 0.45);
    onPresence(Math.max(arrivee, gestes.fin), arrivee > 0);
  };

  defiler();
  const passif = { passive: true };
  addEventListener("pointermove", souris, passif);
  addEventListener("touchstart", doigt, passif);
  addEventListener("touchmove", doigt, passif);
  addEventListener("scroll", defiler, passif);
  addEventListener("resize", defiler, passif);
  return () => {
    removeEventListener("pointermove", souris);
    removeEventListener("touchstart", doigt);
    removeEventListener("touchmove", doigt);
    removeEventListener("scroll", defiler);
    removeEventListener("resize", defiler);
  };
}

/** Rapproche une valeur de sa cible, au même rythme quelle que soit la fréquence d'écran. */
export function amortir(valeur: number, cible: number, vitesse: number, delta: number): number {
  return cible + (valeur - cible) * Math.exp(-vitesse * delta);
}

export function lisser(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}
