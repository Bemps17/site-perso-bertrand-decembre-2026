/**
 * Le repas du caméléon : il vise le logo, le décroche avec sa langue, perd son perchoir et tombe les pattes ouvertes.
 * Son ventre gonfle, puis il rend le logo et se raccroche. Les points sont ceux de `cameleon.tsx`.
 */
type Point = readonly [number, number];
type Trace = readonly Point[];

const DUREE = 6.6;
/** L'instant montré à qui ne veut pas d'animation : le ventre plein. */
const REPU = 3.9;
/** Le sol, sous le perchoir, et l'échelle de l'animal dans la signature. */
const CHUTE = 216, ECHELLE = 0.72, COIN: Point = [75, -18.3];
const PIVOT: Point = [240, 250];
const BOUT_DU_F: Point = [330, 235];

const borner = (x: number) => Math.min(1, Math.max(0, x));
/** Avancée de 0 à 1 entre deux instants. */
const entre = (t: number, a: number, b: number) => borner((t - a) / (b - a));
const doux = (x: number) => x * x * (3 - 2 * x);
const freine = (x: number) => 1 - (1 - x) ** 3;
const passage = (t: number, a: number, b: number) => doux(entre(t, a, b));
const mele = (a: number, b: number, x: number) => a + (b - a) * x;
const meler = (a: Trace, b: Trace, x: number): Trace => a.map((p, i) => [mele(p[0], b[i]![0], x), mele(p[1], b[i]![1], x)]);
/** Un ressort qu'on frappe à l'instant 0. */
const choc = (t: number, vitesse: number, frein: number) => (t < 0 ? 0 : Math.exp(-t * frein) * Math.sin(t * vitesse));

const courbe = (p: Trace) => {
  const n = p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`);
  return `M${n[0]}C${n.slice(1).join(" ")}`;
};
const tourner = ([x, y]: Point, degres: number, [cx, cy]: Point): Point => {
  const a = (degres * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};

const VENTRE: Trace = [[300, 194], [295, 212], [283, 225], [266.5, 233.5], [250, 242], [229, 246], [206, 246]];
const VENTRE_PLEIN: Trace = [[308, 194], [374, 204], [394, 288], [336, 328], [292, 360], [196, 358], [168, 282]];
/** Du museau à la base de la queue, pour cacher ce qui passe derrière lui. */
const DOS = "M258 194H348C366 192 376 178 370 160C350 106 300 58 226 38C238 72 230 104 200 104C112 104 44 156 44 262A62 62 0 0 0 168 262";

type Patte = { hanche: Point; genou: Point; cheville: Point; devant: Trace; derriere: Trace };
const serree = (x: number): Pick<Patte, "devant" | "derriere"> => ({
  devant: [[x, 301], [x + 15, 307], [x + 18, 330], [x + 16, 352], [x + 14, 380], [x + 6, 390], [x - 4, 390]],
  derriere: [[x, 301], [x - 15, 307], [x - 22, 330], [x - 21, 352], [x - 20, 380], [x - 14, 390], [x - 4, 390]],
});
/** Les doigts écartés, un de chaque côté, `angle` tournant toute la main. */
const ouverte = (c: Point, angle: number): Pick<Patte, "devant" | "derriere"> => {
  const main = (s: number): Trace =>
    ([[0, 0], [8 * s, 3], [17 * s, 7], [22 * s, 14], [26 * s, 20], [33 * s, 23], [42 * s, 21]] as Trace).map(([x, y]) => tourner([c[0] + x, c[1] + y], angle, c));
  return { devant: main(1), derriere: main(-1) };
};
const patte = (hanche: Point, genou: Point, cheville: Point, main: Pick<Patte, "devant" | "derriere">): Patte => ({ hanche, genou, cheville, ...main });
const POSES = {
  serre: [patte([208, 246], [200, 274], [212, 301], serree(212)), patte([272, 231], [294, 262], [292, 301], serree(292))],
  // En l'air, tout s'écarte.
  vol: [patte([210, 246], [212, 288], [184, 326], ouverte([184, 326], 32)), patte([276, 229], [322, 236], [346, 276], ouverte([346, 276], -44))],
  // Au sol, le ventre entre les pattes.
  sol: [patte([200, 300], [168, 318], [172, 352], ouverte([172, 352], 0)), patte([322, 290], [368, 306], [362, 352], ouverte([362, 352], 0))],
} satisfies Record<string, Patte[]>;
const melerPatte = (a: Patte, b: Patte, x: number): Patte => {
  const [hanche, genou, cheville] = meler([a.hanche, a.genou, a.cheville], [b.hanche, b.genou, b.cheville], x) as [Point, Point, Point];
  return { hanche, genou, cheville, devant: meler(a.devant, b.devant, x), derriere: meler(a.derriere, b.derriere, x) };
};

/** Le début d'une courbe, jusqu'à la part `x`. */
function couper([a, b, c, d]: [Point, Point, Point, Point], x: number): Trace {
  const m = (p: Point, q: Point): Point => [mele(p[0], q[0], x), mele(p[1], q[1], x)];
  const ab = m(a, b), bc = m(b, c), cd = m(c, d), abc = m(ab, bc), bcd = m(bc, cd);
  return [a, ab, abc, m(abc, bcd)];
}

function preparer(racine: Element) {
  const un = <T extends SVGElement>(s: string) => racine.querySelector<T>(s)!;
  const tous = (s: string) => [...racine.querySelectorAll<SVGElement>(s)];
  const animal = tous(".repas-animal"), logo = un(".repas-logo"), barreTenue = un("[mask]"), langue = un(".repas-langue path"), bout = un(".repas-langue circle");
  const corps = un(".cam-corps"), fond = un(".cam-fond"), ventre = un(".cam-ventre"), machoire = un(".cam-machoire");
  const membres = [un(".cam-arriere"), un(".cam-avant")], devant = [un(".cam-pince1"), un(".cam-pince2")], derriere = tous(".cam-derriere");
  const globe = un(".cam-globe"), iris = un(".cam-iris"), pupille = un(".cam-pupille");
  const touches = [...animal, logo, corps, machoire, globe, iris, pupille];

  function poser(t: number) {
    // Le corps entier : la chute, le bond de retour, puis la barre qui plie.
    const tombe = entre(t, 1.42, 1.84) ** 2, saut = entre(t, 4.98, 5.62);
    const arc = 4 * saut * (1 - saut) * 74;
    const barre = 9 * choc(t - 5.62, 15, 5);
    const y = CHUTE * tombe * (1 - saut) - arc + barre;

    // Le ventre se remplit de la gorge vers la queue.
    const vide = 1 - passage(t, 4.86, 5.14);
    const gorge = (freine(entre(t, 2.62, 2.95)) + 0.16 * choc(t - 2.95, 17, 4.5)) * vide;
    const panse = (freine(entre(t, 2.8, 3.25)) + 0.2 * choc(t - 3.25, 15, 3.5)) * vide;
    const souffle = 0.03 * Math.sin(t * 5) * passage(t, 3.3, 3.6) * vide;
    const hoquet = 0.14 * passage(t, 4.5, 4.8) * vide;
    const v = VENTRE.map((p, i) => {
      const plein = (i < 3 ? gorge : panse) + souffle - hoquet;
      return meler([p], [VENTRE_PLEIN[i]!], plein)[0]!;
    });

    // Au sol, il s'écrase et se redresse ; avant de rendre le logo, il prend son élan.
    const pose = passage(t, 1.84, 1.9) * (1 - passage(t, 4.98, 5.06));
    const ecrase = 30 * choc(t - 1.84, 11, 4.2) * pose + 16 * passage(t, 4.6, 4.92) * (1 - passage(t, 4.94, 5.04)) - 12 * panse * pose;
    const vise = passage(t, 0.05, 0.45) * (1 - passage(t, 0.86, 1.2));
    const tire = passage(t, 0.86, 1.22) * (1 - passage(t, 1.36, 1.6));
    const penche = 13 * vise - 9 * tire + 1.2 * tire * Math.sin(t * 70) + 8 * entre(t, 1.5, 1.84) * (1 - passage(t, 1.84, 2.2)) - 7 * passage(t, 4.55, 4.9) * (1 - saut) + 5 * choc(t - 5.62, 13, 5);
    const place = (p: Point): Point => {
      const [a, b] = tourner(p, penche, PIVOT);
      return [a, b + ecrase];
    };

    // Les pattes lâchent la barre, s'ouvrent, se plantent au sol, puis se referment.
    const lache = passage(t, 1.36, 1.56) * (1 - passage(t, 5.4, 5.62));
    const auSol = passage(t, 1.7, 1.86) * (1 - passage(t, 4.98, 5.14));
    const agite = 9 * Math.sin(t * 34) * lache * (1 - auSol);
    POSES.serre.forEach((serre, i) => {
      const p = melerPatte(serre, melerPatte(POSES.vol[i]!, POSES.sol[i]!, auSol), lache);
      const h = place(auSol > 0 ? meler([p.hanche], [v[i ? 3 : 5]!], auSol * (1 - panse) * 0.8)[0]! : p.hanche);
      const deplace = (q: Point): Point => tourner(q, i ? agite : -agite, h);
      const genou = deplace(p.genou), cheville = deplace(p.cheville);
      membres[i]!.setAttribute("d", courbe([h, meler([h], [genou], 0.75)[0]!, genou, cheville]));
      devant[i]!.setAttribute("d", courbe(p.devant.map(deplace)));
      derriere[i]!.setAttribute("d", courbe(p.derriere.map(deplace)));
    });

    // La gueule : elle s'ouvre pour tirer, mâche, avale, puis rend.
    const machonne = t > 2.12 && t < 2.62 ? Math.abs(Math.sin((t - 2.12) * 12.6)) * 9 : 0;
    const gueule = 26 * passage(t, 0.42, 0.58) * (1 - passage(t, 2.0, 2.1)) + machonne + 30 * passage(t, 4.84, 4.96) * (1 - passage(t, 5.2, 5.4));
    machoire.setAttribute("transform", `rotate(${gueule.toFixed(2)} 262 195)`);

    const bouche = place([336, 203]), dehors: Point = [COIN[0] + bouche[0] * ECHELLE, COIN[1] + bouche[1] * ECHELLE + y];

    // Le logo : il résiste, cède, suit la langue ; au retour il jaillit et reprend sa place.
    const cede = entre(t, 1.36, 2.0), revient = entre(t, 4.92, 5.5), avale = t >= 2.0 && t < 4.92;
    const colle = passage(t, 0.74, 0.76) * (1 - saut);
    const soulage = tire * (1 - cede);
    let prise: Point = [BOUT_DU_F[0] + 3 * soulage, BOUT_DU_F[1] - 7 * soulage + barre * (t > 5.5 ? 1 : 0)];
    let taille = 1, tourne = -2.5 * soulage + 0.5 * soulage * Math.sin(t * 70);
    if (cede > 0 && t < 2.0) {
      const x = doux(cede), vol = Math.sin(Math.PI * cede);
      prise = [mele(prise[0], dehors[0], x) + 46 * vol, mele(prise[1], dehors[1], x) - 34 * vol];
      taille = mele(1, 0.07, doux(entre(t, 1.42, 1.98)));
      tourne = mele(tourne, -115, x);
    }
    if (revient > 0 && revient < 1) {
      const x = freine(revient);
      prise = [mele(dehors[0], BOUT_DU_F[0], x) + 40 * Math.sin(Math.PI * revient), mele(dehors[1], BOUT_DU_F[1], x)];
      taille = mele(0.07, 1, x) + 0.05 * Math.sin(Math.PI * revient);
      tourne = mele(-70, 0, x);
    }
    logo.setAttribute("transform", `translate(${prise[0].toFixed(1)} ${prise[1].toFixed(1)}) rotate(${tourne.toFixed(2)}) scale(${taille.toFixed(3)}) translate(${-BOUT_DU_F[0]} ${-BOUT_DU_F[1]})`);
    // Les encoches des doigts n'existent que sur la barre tenue.
    if (cede > 0 && saut < 0.9) barreTenue.removeAttribute("mask");
    else barreTenue.setAttribute("mask", "url(#prise)");
    logo.style.visibility = avale ? "hidden" : "visible";

    // La langue : détente sèche, collée au bout du F, puis rappelée.
    const sort = freine(entre(t, 0.6, 0.76)), tendue = colle > 0 && t < 2.0;
    const montre = sort > 0 && t < 2.0;
    langue.style.visibility = bout.style.visibility = montre ? "visible" : "hidden";
    if (montre) {
      const cible = tendue ? prise : BOUT_DU_F, creux = (1 - tire * 0.75) * (1 - cede);
      const arcLangue: [Point, Point, Point, Point] = [dehors, [dehors[0] + 20 + 34 * creux, dehors[1] + 12], [cible[0] + 10 + 42 * creux, cible[1] - 30], cible];
      const visible = couper(arcLangue, sort);
      langue.setAttribute("d", courbe(visible));
      const fin = visible[3]!;
      bout.setAttribute("cx", fin[0].toFixed(1));
      bout.setAttribute("cy", fin[1].toFixed(1));
      bout.setAttribute("r", mele(11, 5, cede).toFixed(1));
    }

    // L'œil suit ce qui se passe ; repu, il se ferme à moitié.
    const bas = vise + tire * 0.9 + passage(t, 1.5, 1.7) * (1 - passage(t, 2.0, 2.3)) + passage(t, 5.0, 5.2) * (1 - passage(t, 5.7, 6.1));
    const repu = passage(t, 3.3, 3.6) * (1 - passage(t, 4.4, 4.6)), surpris = passage(t, 1.4, 1.5) * (1 - passage(t, 2.1, 2.3)) + passage(t, 4.6, 4.8) * (1 - passage(t, 5.2, 5.5));
    const o = borner(bas);
    iris.style.transform = `translate(${mele(8.7, 4, o)}px, ${mele(mele(-2.2, 9.5, o), 6, repu)}px)`;
    pupille.style.transform = `translate(${mele(13.6, 6, o)}px, ${mele(mele(-3.4, 15, o), 9, repu)}px)`;
    globe.style.transform = `scale(${1 + 0.09 * surpris}, ${1 + 0.09 * surpris - 0.22 * repu})`;

    // La peau vire au vert pendant qu'il digère.
    const vert = Math.round(100 * passage(t, 2.9, 3.6) * (1 - passage(t, 4.7, 5.3)));
    for (const a of animal) {
      a.style.transform = `translateY(${y.toFixed(1)}px)`;
      a.style.color = vert ? `color-mix(in oklab, #2fbf71 ${vert}%, var(--color-aube))` : "";
    }
    corps.setAttribute("transform", `translate(0 ${ecrase.toFixed(1)}) rotate(${penche.toFixed(2)} ${PIVOT.join(" ")})`);
    ventre.setAttribute("d", courbe(v));
    fond.setAttribute("d", `${DOS}L${courbe([...v].reverse()).slice(1)}Z`);
  }

  function ranger() {
    poser(0);
    fond.removeAttribute("d");
    for (const e of touches) e.removeAttribute("style");
    for (const e of [logo, corps, machoire]) e.removeAttribute("transform");
    langue.removeAttribute("style");
    bout.removeAttribute("style");
  }
  return { poser, ranger };
}

/** Joue la scène une fois. Rend de quoi l'arrêter. */
export function jouer(racine: Element, fini: () => void) {
  const { poser, ranger } = preparer(racine);
  let image = 0, debut = 0, minuterie: ReturnType<typeof setTimeout> | undefined;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    poser(REPU);
    minuterie = setTimeout(fini, 2500);
  } else {
    const tour = (maintenant: number) => {
      debut ||= maintenant;
      const t = (maintenant - debut) / 1000;
      if (t >= DUREE) return fini();
      poser(t);
      image = requestAnimationFrame(tour);
    };
    image = requestAnimationFrame(tour);
  }
  return () => {
    cancelAnimationFrame(image);
    clearTimeout(minuterie);
    ranger();
  };
}
