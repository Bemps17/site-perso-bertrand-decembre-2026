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

/** Le caméléon, sans son cadre : à poser dans un `<svg>`. Il prend la couleur du texte. */
export function Animal() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round">
      {Object.entries(TRACES).map(([nom, d]) => (
        <path key={nom} className={`cam-${nom}`} pathLength="1" d={d} />
      ))}
      <g strokeWidth="9">
        <circle className="cam-globe" cx="284" cy="138" r="36" />
        <circle className="cam-iris" cx="284" cy="138" r="19.5" />
      </g>
      <circle className="cam-pupille" cx="284" cy="138" r="7.5" fill="currentColor" stroke="none" />
    </g>
  );
}

/** La tête et l'œil seulement : le bouton du mode caméléon, à ne pas confondre avec le logo. */
export function TeteCameleon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="186 14 208 208" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path strokeWidth="17" d="M222 210C230 200 242 194 258 194H348C366 192 376 178 370 160C350 106 300 58 226 38C238 72 230 104 206 122" />
      <circle strokeWidth="13" cx="284" cy="138" r="34" />
      <circle cx="294" cy="135" r="13" fill="currentColor" stroke="none" />
    </svg>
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
