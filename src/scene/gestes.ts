/**
 * Lus à chaque image : position du doigt ou de la souris (-1 à 1), défilement du premier écran (0 à 1),
 * et le coucher du soleil en bas de page. `fin` vaut 1 dès que l'on a quitté le premier écran.
 */
export type Gestes = {
  x: number;
  y: number;
  defilement: number;
  fin: number;
  /** Où l'astre se couche : le milieu de l'espace qui lui est réservé (`data-coucher`), en px depuis le haut de l'écran, et son rayon. */
  coucher: { y: number; rayon: number };
};

const borner = (t: number) => Math.min(1, Math.max(0, t));

/** `onPresence` reçoit l'opacité du décor, et si l'on est sur le premier écran : il s'efface derrière les textes à lire. */
export function suivreGestes(gestes: Gestes, onPresence: (presence: number, enHaut: boolean) => void): () => void {
  const place = document.querySelector<HTMLElement>("[data-coucher]");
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
    gestes.defilement = borner(scrollY / innerHeight);
    const arrivee = borner((0.85 - gestes.defilement) / 0.45);
    gestes.fin = arrivee > 0 ? 0 : 1;
    // L'astre avance avec la page, dans l'espace vide sous les boutons : il ne passe jamais derrière un mot.
    const { top = Infinity, height = 0 } = place?.getBoundingClientRect() ?? {};
    gestes.coucher = { y: top + height * 0.56, rayon: Math.min(innerHeight * 0.088, height * 0.24) };
    const soir = borner((innerHeight - top) / Math.min(height, innerHeight * 0.3));
    onPresence(Math.max(arrivee, soir), arrivee > 0);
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

/**
 * Place laissée aux astres du fond, 0 à 1 : ils ont disparu avant que la scène du soleil n'apparaisse,
 * en haut comme en bas. Sans scène sur la page, ils ont tout le ciel.
 */
export function placeDesAstres(): number {
  if (!document.querySelector("[data-scene]")) return 1;
  const bas = document.querySelector("[data-coucher]")?.getBoundingClientRect().top ?? Infinity;
  return lisser(Math.min((scrollY / innerHeight - 0.85) / 0.35, (bas / innerHeight - 1) / 0.45));
}

/** Rapproche une valeur de sa cible, au même rythme quelle que soit la fréquence d'écran. */
export function amortir(valeur: number, cible: number, vitesse: number, delta: number): number {
  return cible + (valeur - cible) * Math.exp(-vitesse * delta);
}

export function lisser(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}
