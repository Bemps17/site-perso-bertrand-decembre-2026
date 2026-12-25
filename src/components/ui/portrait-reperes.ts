/**
 * Les mêmes points du visage sur les deux photos, en pixels : portrait du site (1024 × 1536), puis photo réelle (1254 × 1254).
 * La déformation les fait se rejoindre. Changer une photo oblige à les relever de nouveau.
 */
export const REPERES: readonly (readonly [number, number, number, number])[] = [
  // Contour du crâne
  [530, 68, 647, 106], [350, 150, 500, 163], [690, 125, 800, 172], [300, 200, 448, 235], [765, 210, 858, 245], [268, 320, 406, 330], [793, 340, 884, 350],
  // Yeux
  [385, 490, 519, 451], [621, 465, 761, 451],
  // Lunettes
  [272, 472, 403, 420], [370, 465, 495, 416], [452, 490, 602, 440], [455, 520, 600, 478], [435, 570, 585, 513], [365, 584, 500, 530], [298, 565, 412, 508],
  [495, 483, 637, 435], [522, 480, 670, 440], [620, 447, 780, 421], [720, 443, 882, 432], [705, 535, 865, 515], [610, 566, 795, 535], [560, 555, 690, 510],
  // Nez, bouche, menton
  [505, 620, 632, 592], [500, 655, 633, 628], [442, 620, 557, 590], [562, 625, 714, 592],
  [430, 722, 535, 690], [612, 708, 748, 687], [520, 717, 640, 703], [515, 742, 635, 728], [500, 893, 635, 893],
  // Mâchoire et oreilles
  [305, 640, 425, 650], [370, 810, 505, 830], [775, 650, 860, 650], [735, 740, 820, 740], [650, 850, 745, 840],
  [822, 388, 902, 425], [847, 450, 909, 450], [795, 600, 880, 605], [250, 475, 382, 440],
  // Col, cravate, épaules
  [370, 1062, 480, 1055], [628, 1050, 790, 1058], [428, 975, 548, 990], [570, 1005, 715, 990], [430, 1088, 590, 1075], [512, 1090, 665, 1075],
  [290, 898, 385, 812], [810, 685, 835, 760], [110, 965, 50, 935], [1020, 865, 1220, 930], [370, 1480, 620, 1254],
];

export const REVE = { fichier: "/media/bertrand/portrait.webp", largeur: 1024, hauteur: 1536 } as const;
/** `x`, `y`, `echelle` posent la photo réelle sur le portrait, visage contre visage. */
export const REEL = { fichier: "/media/bertrand/portrait-reel.webp", largeur: 1254, hauteur: 1254, x: -142, y: -35, echelle: 1.05 } as const;

/** Prolonge le déplacement des repères à toute l'image (plaque mince) : lisse partout, exact sur chaque repère. */
export function correspondance(): (x: number, y: number) => [number, number] {
  const n = REPERES.length;
  const u = (dx: number, dy: number) => {
    const r2 = dx * dx + dy * dy;
    return r2 === 0 ? 0 : r2 * Math.log(r2);
  };
  // En unités proches de 1, pour que le calcul reste précis.
  const pts = REPERES.map(([x, y]) => [x / 1000, y / 1000] as const);
  const m = [...Array(n + 3).keys()].map((i) => {
    const ligne = new Array<number>(n + 5).fill(0);
    if (i < n) {
      const [x, y] = pts[i]!;
      pts.forEach(([a, b], j) => (ligne[j] = u(x - a, y - b)));
      ligne[i]! += 0.0004; // Un rien de souplesse évite les plis entre deux repères serrés.
      ligne.splice(n, 5, 1, x, y, REPERES[i]![2] / 1000, REPERES[i]![3] / 1000);
    } else {
      pts.forEach(([a, b], j) => (ligne[j] = [1, a, b][i - n]!));
    }
    return ligne;
  });
  // Pivot de Gauss.
  for (let c = 0; c < n + 3; c++) {
    let p = c;
    for (let i = c + 1; i < n + 3; i++) if (Math.abs(m[i]![c]!) > Math.abs(m[p]![c]!)) p = i;
    [m[c], m[p]] = [m[p]!, m[c]!];
    for (let i = 0; i < n + 3; i++) {
      if (i === c) continue;
      const f = m[i]![c]! / m[c]![c]!;
      if (f) for (let j = c; j < n + 5; j++) m[i]![j]! -= f * m[c]![j]!;
    }
  }
  const poids = m.map((ligne, i) => [ligne[n + 3]! / ligne[i]!, ligne[n + 4]! / ligne[i]!] as const);
  return (px, py) => {
    const x = px / 1000, y = py / 1000;
    const base = [1, x, y];
    let sx = 0, sy = 0;
    poids.forEach(([a, b], i) => {
      const k = i < n ? u(x - pts[i]![0], y - pts[i]![1]) : base[i - n]!;
      sx += a * k;
      sy += b * k;
    });
    return [sx * 1000, sy * 1000];
  };
}
