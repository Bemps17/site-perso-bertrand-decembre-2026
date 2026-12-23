"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { suivreGestes, type Gestes } from "./gestes";
import { choisirNiveau, estNiveau, lireIndices, type Niveau } from "./niveau";

const Toile = dynamic(() => import("./toile"), { ssr: false });

export type NomScene = "aube" | "atelier";

export type ProprietesScene = {
  niveau: Exclude<Niveau, "fixe">;
  gestes: RefObject<Gestes>;
  /** Montre directement l'état final, sans mouvement : sert à fabriquer l'image fixe. */
  arret: boolean;
};

type Images = { portrait: string; paysage: string };

type Props = {
  nom: NomScene;
  /** Images fixes : la même scène, déjà installée. */
  image: Images;
  /** Décor posé sous une toile transparente. */
  fond?: Images;
  /** Affiche le niveau et la fluidité, pour les prototypes. */
  mesures?: boolean;
};

const noms: Record<Niveau, string> = { complet: "complet", allege: "allégé", fixe: "image fixe" };

export function Scene({ nom, image, fond, mesures = false }: Props) {
  const gestes = useRef<Gestes>({ x: 0, y: 0, defilement: 0 });
  const [reglage, setReglage] = useState<{ niveau: Niveau; arret: boolean; force: boolean }>();
  const [prete, setPrete] = useState(false);
  const [mesure, setMesure] = useState<{ images: number; resolution: number }>();

  useEffect(() => {
    // Attend que la page soit affichée avant de charger la 3D.
    const attente = requestAnimationFrame(() => {
      const parametres = new URLSearchParams(location.search);
      const demande = parametres.get("niveau");
      setReglage({
        niveau: estNiveau(demande) ? demande : choisirNiveau(lireIndices()),
        arret: parametres.has("arret"),
        force: demande !== null,
      });
    });
    const arreter = suivreGestes(gestes.current);
    return () => {
      cancelAnimationFrame(attente);
      arreter();
    };
  }, []);

  const onPrete = useCallback(() => setPrete(true), []);
  const onAbandon = useCallback(() => {
    setReglage((r) => r && { ...r, niveau: "fixe" });
  }, []);

  const niveau = reglage?.niveau;
  return (
    <>
      <div className="fixed inset-x-0 top-0 -z-10 h-lvh bg-nuit" aria-hidden="true" data-scene={niveau} data-prete={prete}>
        {fond && <ImageFixe image={fond} />}
        {niveau === "fixe" && <ImageFixe image={image} />}
        <noscript>
          <ImageFixe image={image} />
        </noscript>
        {niveau && niveau !== "fixe" && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${prete ? "opacity-100" : "opacity-0"}`}>
            <Toile
              nom={nom}
              niveau={niveau}
              gestes={gestes}
              arret={reglage.arret}
              adapter={!reglage.force}
              onPrete={onPrete}
              onAbandon={onAbandon}
              onMesure={setMesure}
            />
          </div>
        )}
      </div>
      {mesures && niveau && (
        <p className="text-brume">
          Affichage : {noms[niveau]}
          {niveau !== "fixe" && mesure && `, ${mesure.images} images par seconde, résolution ${mesure.resolution.toFixed(2)}`}
        </p>
      )}
    </>
  );
}

function ImageFixe({ image }: { image: Images }) {
  return (
    <picture>
      <source media="(orientation: landscape)" srcSet={image.paysage} />
      {/* L'image change de cadrage selon l'écran, ce que next/image ne fait pas. */}
      <img src={image.portrait} alt="" className="absolute inset-0 h-full w-full object-cover" />
    </picture>
  );
}
