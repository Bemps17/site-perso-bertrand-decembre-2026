/** Tracés du logo validé par Bertrand le 24 décembre 2026. Repère : 27 1 360 360. */
const TRACES = {
  trait:
    "M258 194H348C366 192 376 178 370 160C350 106 300 58 226 38C238 72 230 104 200 104C112 104 44 156 44 262A62 62 0 0 0 168 262A48 48 0 0 0 72 262A34 34 0 0 0 140 262A20 20 0 0 0 100 262",
  arc1: "M186.4 131.5C171.3 132.6 156.5 135.6 142.5 141.1C130 146 118.3 153 108.4 162.1C98.3 171.3 90.2 182.5 84.4 194.9",
  arc2: "M182.6 157.9C174.4 158.9 166.3 160.5 158.5 163C151.6 165.2 145 168.1 138.8 171.8C133.2 175.1 127.9 179.1 123.3 183.8",
  ventre: "M300 194C290 230 252 246 206 246",
  patte: "M254 240V292",
  pied: "M226 324A28 32 0 0 1 282 324",
} as const;

/** Chaque patte serre la barre du F, de 331 à 371 dans ce repère : un doigt passe devant, l'autre derrière. */
const PRISES = [212, 292];
export const DOIGTS_DEVANT = PRISES.map((x) => `M${x} 301C${x + 15} 307 ${x + 18} 330 ${x + 16} 352C${x + 14} 380 ${x + 6} 390 ${x - 4} 390`);
export const DOIGTS_DERRIERE = PRISES.map((x) => `M${x} 301C${x - 15} 307 ${x - 22} 330 ${x - 21} 352C${x - 20} 380 ${x - 14} 390 ${x - 4} 390`);

const PATTES = {
  arriere: "M208 246C200 266 206 284 212 301",
  avant: "M272 231C288 250 294 274 292 301",
  pince1: DOIGTS_DEVANT[0]!,
  pince2: DOIGTS_DEVANT[1]!,
};

const { trait, arc1, arc2, ventre } = TRACES;
const CORPS = { trait, arc1, arc2, ventre, machoire: "M262 195L338 200" };

const traces = (liste: Record<string, string>) =>
  Object.entries(liste).map(([nom, d]) => <path key={nom} className={`cam-${nom}`} pathLength="1" d={d} />);

/** Le caméléon, sans son cadre : à poser dans un `<svg>`. Il prend la couleur du texte. Perché, il a deux pattes accrochées à la barre du F. */
export function Animal({ perche = false }: { perche?: boolean }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round">
      {perche && traces(PATTES)}
      <g className="cam-corps">
        {perche && <path className="cam-fond" />}
        {traces(perche ? CORPS : TRACES)}
        <g strokeWidth="9">
          <circle className="cam-globe" cx="284" cy="138" r="36" />
          <circle className="cam-iris" cx="284" cy="138" r="19.5" />
        </g>
        <circle className="cam-pupille" cx="284" cy="138" r="7.5" fill="currentColor" stroke="none" />
      </g>
    </g>
  );
}

/** L'emblème du site. Avec `apparait`, seul l'œil s'ouvre d'abord, puis la patte, le dos et tout l'animal. */
export function Cameleon({ className = "", apparait = false }: { className?: string; apparait?: boolean }) {
  return (
    <svg viewBox="27 1 360 360" aria-hidden="true" className={`cameleon ${className}`} data-apparait={apparait}>
      <Animal />
    </svg>
  );
}
