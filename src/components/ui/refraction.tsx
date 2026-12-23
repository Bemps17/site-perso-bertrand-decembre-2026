"use client";

import { useEffect, useId, useState, type RefObject } from "react";

type Taille = { largeur: number; hauteur: number; rayon: number };

/** Largeur de la tranche de verre qui courbe le décor, en pixels. */
const TRANCHE = 14;

/**
 * Carte de déplacement : le rouge décale en largeur, le vert en hauteur, le gris ne bouge pas.
 * Le centre est gris, seul le bord du panneau courbe donc ce qu'il y a derrière.
 */
function carte({ largeur, hauteur, rayon }: Taille): string {
  const cadre = `width="${largeur}" height="${hauteur}"`;
  const degrade = (id: string, sens: string, couleur: string) =>
    `<linearGradient id="${id}" x1="0" y1="0" ${sens}><stop stop-color="#000"/><stop offset="1" stop-color="${couleur}"/></linearGradient>`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" ${cadre}><defs>` +
    degrade("x", 'x2="1" y2="0"', "#f00") +
    degrade("y", 'x2="0" y2="1"', "#0f0") +
    `<filter id="f"><feGaussianBlur stdDeviation="${TRANCHE / 2}"/></filter></defs>` +
    `<rect ${cadre} fill="url(#x)"/><rect ${cadre} fill="url(#y)" style="mix-blend-mode:screen"/>` +
    `<rect x="${TRANCHE}" y="${TRANCHE}" width="${largeur - 2 * TRANCHE}" height="${hauteur - 2 * TRANCHE}" ` +
    `rx="${Math.max(0, rayon - TRANCHE / 2)}" fill="#808080" filter="url(#f)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * Courbe le décor sur le bord d'un panneau `verre`, comme une vraie plaque de verre.
 * Seuls les navigateurs Chromium savent le faire ; les autres gardent le flou.
 */
export function Refraction({ cible }: { cible: RefObject<HTMLElement | null> }) {
  const id = `verre${useId().replace(/\W/g, "")}`;
  const [taille, setTaille] = useState<Taille>();

  useEffect(() => {
    const panneau = cible.current;
    if (!panneau || !("userAgentData" in navigator)) return;
    const observateur = new ResizeObserver(() => {
      const { offsetWidth: largeur, offsetHeight: hauteur } = panneau;
      if (largeur && hauteur) setTaille({ largeur, hauteur, rayon: parseFloat(getComputedStyle(panneau).borderRadius) || 0 });
    });
    observateur.observe(panneau);
    return () => observateur.disconnect();
  }, [cible]);

  useEffect(() => {
    if (taille) cible.current?.style.setProperty("--refraction", `blur(10px) url(#${id})`);
  }, [cible, id, taille]);

  if (!taille) return null;
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feImage href={carte(taille)} width={taille.largeur} height={taille.hauteur} preserveAspectRatio="none" result="carte" />
        <feDisplacementMap in="SourceGraphic" in2="carte" scale={-90} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
