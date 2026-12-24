"use client";

import { useEffect, useRef, useState } from "react";
import { Animal } from "./cameleon";

/** Des points pris sur le tracé du logo : de loin, quelques étoiles de plus. */
const ETOILES = [[258, 194], [317, 194], [364, 145], [321, 89], [227, 42], [224, 93], [156, 109], [93, 140], [51, 209], [57, 300], [142, 312], [155, 229], [76, 243], [126, 289], [226, 324], [282, 324]] as const;

/**
 * Le caméléon caché : une constellation dans le décor, qui devient l'animal au passage de la souris ou au toucher,
 * puis se refond dans le ciel. C'est un clin d'œil, sans information : les lecteurs d'écran et le clavier l'ignorent.
 * À poser dans un vide, jamais devant un texte ou un bouton. Le parent n'a pas de hauteur.
 */
export function Cachette({ className }: { className: string }) {
  const [vu, setVu] = useState(false);
  const depart = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(depart.current), []);

  function montrer() {
    clearTimeout(depart.current);
    setVu(true);
    depart.current = setTimeout(() => setVu(false), 7000);
  }

  return (
    <div className="relative z-10 h-0" aria-hidden="true">
      <svg viewBox="27 1 360 360" className={`cachette absolute ${className}`} data-vu={vu || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && montrer()} onClick={montrer}>
        <rect x="27" y="1" width="360" height="360" fill="transparent" />
        <g className="cachette-ciel" fill="currentColor">
          {ETOILES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3 + (i % 3)} />)}
          <circle cx="284" cy="138" r="8" />
        </g>
        <Animal />
      </svg>
    </div>
  );
}
