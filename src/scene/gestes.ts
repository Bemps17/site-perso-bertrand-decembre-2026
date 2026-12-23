/** Position du doigt ou de la souris (-1 à 1) et défilement (0 à 1), lus à chaque image. */
export type Gestes = { x: number; y: number; defilement: number };

export function suivreGestes(gestes: Gestes): () => void {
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
    gestes.defilement = Math.min(1, Math.max(0, scrollY / innerHeight));
  };

  defiler();
  const passif = { passive: true };
  addEventListener("pointermove", souris, passif);
  addEventListener("touchstart", doigt, passif);
  addEventListener("touchmove", doigt, passif);
  addEventListener("scroll", defiler, passif);
  return () => {
    removeEventListener("pointermove", souris);
    removeEventListener("touchstart", doigt);
    removeEventListener("touchmove", doigt);
    removeEventListener("scroll", defiler);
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
