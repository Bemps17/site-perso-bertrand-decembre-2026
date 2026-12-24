/** Le caméléon du logo : arcs sur le dos, œil qui regarde ailleurs. Dessin validé ; son apparition est encore provisoire. */
export function Cameleon() {
  return (
    <svg
      viewBox="27 1 360 360"
      aria-hidden="true"
      className="p-logo"
      fill="none"
      stroke="currentColor"
      strokeWidth="16"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        className="cam-t cam-trait"
        pathLength="1"
        d="M258 194H348C366 192 376 178 370 160C350 106 300 58 226 38C238 72 230 104 200 104C112 104 44 156 44 262A62 62 0 0 0 168 262A48 48 0 0 0 72 262A34 34 0 0 0 140 262A20 20 0 0 0 100 262"
      />
      <path className="cam-t cam-arc1" pathLength="1" d="M186.4 131.5C171.3 132.6 156.5 135.6 142.5 141.1C130 146 118.3 153 108.4 162.1C98.3 171.3 90.2 182.5 84.4 194.9" />
      <path className="cam-t cam-arc2" pathLength="1" d="M182.6 157.9C174.4 158.9 166.3 160.5 158.5 163C151.6 165.2 145 168.1 138.8 171.8C133.2 175.1 127.9 179.1 123.3 183.8" />
      <path className="cam-t cam-ventre" pathLength="1" d="M300 194C290 230 252 246 206 246" />
      <path className="cam-t cam-patte" pathLength="1" d="M254 240V292" />
      <path className="cam-t cam-pied" pathLength="1" d="M226 324A28 32 0 0 1 282 324" />
      <g strokeWidth="9">
        <circle className="cam-o" cx="284" cy="138" r="36" />
        <circle className="cam-i" cx="284" cy="138" r="19.5" />
      </g>
      <circle className="cam-p" cx="284" cy="138" r="7.5" fill="currentColor" stroke="none" />
    </svg>
  );
}
