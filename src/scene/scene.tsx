"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { mesurer } from "@/lib/mesure";
import { suivreGestes, type Gestes } from "./gestes";
import { choisirNiveau, estNiveau, lireIndices, type Niveau } from "./niveau";

const Toile = dynamic(() => import("./toile"), { ssr: false });

export type ProprietesScene = {
  niveau: Exclude<Niveau, "fixe">;
  gestes: RefObject<Gestes>;
  /** Montre directement l'état final, sans mouvement : sert à fabriquer l'image fixe. */
  arret: boolean;
};

const noms: Record<Niveau, string> = { complet: "complet", allege: "allégé", fixe: "image fixe" };

/**
 * Décor de l'accueil, derrière la page. Réglages dans l'adresse :
 * `?niveau=complet|allege|fixe` impose un niveau, `&arret` montre l'état final,
 * `?mesures` affiche la fluidité en haut à droite. Le compteur est toujours là sur
 * les aperçus Vercel (`COMPTEUR` dans `next.config.ts`), jamais en production sans ce réglage.
 */
export function Scene() {
  const gestes = useRef<Gestes>({ x: 0, y: 0, defilement: 0, fin: 0 });
  const cadre = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reglage, setReglage] = useState<{ niveau: Niveau; arret: boolean; force: boolean; mesures: boolean }>();
  const [prete, setPrete] = useState(false);
  const [mesure, setMesure] = useState<{ images: number; resolution: number }>();

  useEffect(() => {
    // Attend que la page soit affichée avant de charger la 3D.
    const attente = requestAnimationFrame(() => {
      const parametres = new URLSearchParams(location.search);
      const demande = parametres.get("niveau");
      const choix = estNiveau(demande) ? { niveau: demande, raison: "impose" } : choisirNiveau(lireIndices());
      mesurer("scene_niveau", choix);
      setReglage({
        niveau: choix.niveau,
        arret: parametres.has("arret"),
        force: demande !== null,
        mesures: process.env.COMPTEUR === "oui" || parametres.has("mesures"),
      });
    });
    const arreter = suivreGestes(gestes.current, (presence) => {
      cadre.current?.style.setProperty("opacity", presence.toFixed(3));
      setVisible(presence > 0);
    });
    return () => {
      cancelAnimationFrame(attente);
      arreter();
    };
  }, []);

  const onPrete = useCallback(() => setPrete(true), []);
  const onAbandon = useCallback(() => {
    mesurer("scene_niveau", { niveau: "fixe", raison: "abandon" });
    setReglage((r) => r && { ...r, niveau: "fixe" });
  }, []);

  const niveau = reglage?.niveau;
  return (
    <>
      <div ref={cadre} className="fixed inset-x-0 top-0 -z-10 h-lvh bg-nuit" aria-hidden="true" data-scene={niveau} data-prete={prete}>
        {niveau === "fixe" && <ImageFixe />}
        <noscript>
          <ImageFixe />
        </noscript>
        {niveau && niveau !== "fixe" && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${prete ? "opacity-100" : "opacity-0"}`}>
            <Toile
              niveau={niveau}
              gestes={gestes}
              arret={reglage.arret}
              visible={visible}
              adapter={!reglage.force}
              onPrete={onPrete}
              onAbandon={onAbandon}
              onMesure={setMesure}
            />
          </div>
        )}
      </div>
      {reglage?.mesures && (
        <div className="fixed top-4 right-4 z-50 md:top-28 rounded-lg bg-nuit/90 px-4 py-2 text-right text-lune" data-compteur>
          <p className="text-4xl font-bold tabular-nums">
            {reglage.niveau === "fixe" ? "Fixe" : (mesure?.images ?? "…")}
          </p>
          <p className="text-sm text-brume">
            {reglage.niveau === "fixe" ? "image sans 3D" : "images par seconde"}
          </p>
          {reglage.niveau !== "fixe" && (
            <p className="text-sm text-brume">
              {noms[reglage.niveau]}
              {mesure && `, résolution ${mesure.resolution.toFixed(2)}`}
            </p>
          )}
        </div>
      )}
    </>
  );
}

/** La même scène, soleil levé. Fabriquée par `scripts/image-fixe.mjs`. */
function ImageFixe() {
  return (
    <picture>
      <source media="(orientation: landscape)" srcSet="/media/aube/paysage.webp" />
      {/* L'image change de cadrage selon l'écran, ce que next/image ne fait pas. */}
      <img src="/media/aube/portrait.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
    </picture>
  );
}
