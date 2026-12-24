"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { mesurer } from "@/lib/mesure";
import { useCameleon, useEffetsLegers, useMode } from "@/lib/mode";
import { suivreGestes, type Gestes } from "./gestes";
import { choisirNiveau, estNiveau, lireIndices, type Niveau } from "./niveau";

const Toile = dynamic(() => import("./toile"), { ssr: false });

const noms: Record<Niveau, string> = { complet: "complet", allege: "allégé", fixe: "image fixe" };

const rien = () => {};

/**
 * Décor de l'accueil, derrière la page. Réglages dans l'adresse :
 * `?niveau=complet|allege|fixe` impose un niveau, `&arret` montre l'état final,
 * `?mesures` affiche la fluidité en bas à gauche. Le compteur est toujours là sur
 * les aperçus Vercel (`COMPTEUR` dans `next.config.ts`), jamais en production sans ce réglage.
 */
export function Scene() {
  const mode = useMode();
  const cameleon = useCameleon();
  const legers = useEffetsLegers();
  const ouvert = useRef(cameleon);
  // "posee" : la peau couvre tout, le décor dessous se repose. "non" : elle est partie.
  const [peau, setPeau] = useState<"non" | "bouge" | "posee">("non");
  const [enHaut, setEnHaut] = useState(true);
  const gestes = useRef<Gestes>({ x: 0, y: 0, defilement: 0, fin: 0, coucher: { y: 0, rayon: 60 } });
  const cadre = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [choisi, setReglage] = useState<{ niveau: Niveau; arret: boolean; force: boolean; mesures: boolean }>();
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
    const arreter = suivreGestes(gestes.current, (presence, haut) => {
      // En mode caméléon, la forêt va jusqu'au bout : le soleil ne revient pas en bas de page.
      const opacite = ouvert.current && !haut ? 0 : presence;
      setEnHaut(haut);
      cadre.current?.style.setProperty("opacity", opacite.toFixed(3));
      setVisible(opacite > 0);
      cadre.current?.style.setProperty("--coucher", haut ? null : `${Math.round(gestes.current.coucher.y)}px`);
      cadre.current?.style.setProperty("--defile", `${Math.round(scrollY)}px`);
    });
    return () => {
      cancelAnimationFrame(attente);
      arreter();
    };
  }, []);

  // Le visiteur peut demander des effets allégés dans le menu.
  const reglage = choisi && legers ? { ...choisi, niveau: "fixe" as const } : choisi;
  useEffect(() => {
    ouvert.current = cameleon;
    dispatchEvent(new Event("scroll")); // la présence du décor en dépend
  }, [cameleon]);
  const onPose = useCallback((posee: boolean) => setPeau(posee ? "posee" : "non"), []);
  const [sansPeau, setSansPeau] = useState(false);
  const onSansPeau = useCallback(() => setSansPeau(true), []);
  // Elle reste le temps de se retirer.
  if (cameleon && peau === "non") setPeau("bouge");
  const immobile = sansPeau || reglage?.niveau === "fixe";
  if (!cameleon && peau !== "non" && (immobile || peau === "posee")) setPeau(immobile ? "non" : "bouge");

  const onPrete = useCallback(() => setPrete(true), []);
  const onAbandon = useCallback(() => {
    mesurer("scene_niveau", { niveau: "fixe", raison: "abandon" });
    setReglage((r) => r && { ...r, niveau: "fixe" });
  }, []);

  const niveau = reglage?.niveau;
  return (
    <>
      <div ref={cadre} className="fixed inset-x-0 top-0 -z-10 h-lvh bg-nuit" aria-hidden="true" data-scene={niveau} data-prete={prete} data-mue={peau === "posee" || undefined}>
        {niveau === "fixe" && <ImageFixe />}
        <noscript>
          <ImageFixe />
        </noscript>
        {niveau && niveau !== "fixe" && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${prete ? "opacity-100" : "opacity-0"}`}>
            {/* Une toile neuve par mode : un contexte rendu ne se reprend pas. */}
            <Toile
              key={mode}
              mode={mode}
              niveau={niveau}
              gestes={gestes}
              arret={reglage.arret}
              visible={visible && !(peau === "posee" && enHaut)}
              adapter={!reglage.force}
              onPrete={onPrete}
              onAbandon={onAbandon}
              onMesure={setMesure}
            />
          </div>
        )}
        {niveau && peau !== "non" && (
          <div className="absolute inset-0" hidden={!enHaut} data-peau={peau}>
            {sansPeau ? (
              <div className="peau-simple absolute inset-0" />
            ) : (
              <Toile
                mode="cameleon"
                niveau={niveau === "fixe" ? "allege" : niveau}
                ouvert={ouvert}
                onPose={onPose}
                gestes={gestes}
                arret={niveau === "fixe" || reglage.arret}
                visible={enHaut}
                adapter={!reglage.force}
                onPrete={rien}
                onAbandon={onSansPeau}
                onMesure={setMesure}
              />
            )}
          </div>
        )}
      </div>
      {reglage?.mesures && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg bg-nuit/90 px-4 py-2 text-lune" data-compteur>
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

/** La même scène, astre levé, une image par mode. Fabriquées par `scripts/image-fixe.mjs`. La feuille de style montre celle du mode choisi. */
function ImageFixe() {
  return (["sombre", "clair"] as const).map((mode) => (
    <picture key={mode} data-image={mode}>
      <source media="(orientation: landscape)" srcSet={`/media/aube/paysage-${mode}.webp`} />
      {/* L'image change de cadrage selon l'écran, ce que next/image ne fait pas. */}
      <img src={`/media/aube/portrait-${mode}.webp`} alt="" loading="lazy" />
    </picture>
  ));
}
