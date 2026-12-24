"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { Mode } from "@/lib/mode";
import { aube } from "./aube/shaders";
import { creerPeau } from "./cameleon/peindre";
import { peau } from "./cameleon/shaders";
import type { Gestes } from "./gestes";
import { jour } from "./jour/shaders";
import type { Niveau } from "./niveau";
import { creerPeintre } from "./peindre";
import { creerDessin } from "./webgl";

type Props = {
  niveau: Exclude<Niveau, "fixe">;
  mode: Mode | "cameleon";
  /** Pour la peau du caméléon : se pose-t-elle ? Elle prévient quand elle est posée ou partie. */
  ouvert?: RefObject<boolean>;
  onPose?: (posee: boolean) => void;
  gestes: RefObject<Gestes>;
  /** Montre directement l'état final, sans mouvement : sert à fabriquer l'image fixe. */
  arret: boolean;
  /** Faux quand le décor est effacé derrière les textes : plus rien n'est dessiné. */
  visible: boolean;
  /** Baisse la résolution si l'appareil peine. Ne la remonte jamais. */
  adapter: boolean;
  onPrete: () => void;
  onAbandon: () => void;
  onMesure: (mesure: { images: number; resolution: number }) => void;
};

const DUREE_MESURE = 2000;

export default function Toile({ niveau, mode, ouvert, onPose, gestes, arret, visible, adapter, onPrete, onAbandon, onMesure }: Props) {
  const toile = useRef<HTMLCanvasElement>(null);
  const pause = useRef<(cachee: boolean) => void>(() => {});

  useEffect(() => {
    const t = toile.current!;
    const complet = niveau === "complet";
    const dessin = mode === "cameleon" ? creerDessin(t, peau, true) : creerDessin(t, mode === "clair" ? jour : aube(complet));
    if (!dessin) {
      const attente = requestAnimationFrame(onAbandon);
      return () => cancelAnimationFrame(attente);
    }
    const { gl } = dessin;
    const peindre =
      mode === "cameleon"
        ? creerPeau(dessin, gestes.current, arret, () => ouvert?.current ?? true, (posee) => onPose?.(posee))
        : creerPeintre(dessin, mode, gestes.current, arret);
    let resolution = Math.min(devicePixelRatio, complet ? 2 : 1.5);
    let image = 0, avant = 0, cachee = false, prete = false, chauffe = true;
    let debut = 0, images = 0;

    const tailler = () => {
      t.width = Math.max(1, Math.round(t.clientWidth * resolution));
      t.height = Math.max(1, Math.round(t.clientHeight * resolution));
      gl.viewport(0, 0, t.width, t.height);
    };
    function mesurer(maintenant: number) {
      if (debut === 0) {
        debut = maintenant;
        images = 0;
        return;
      }
      images++;
      if (maintenant - debut < DUREE_MESURE) return;
      const parSeconde = (images * 1000) / (maintenant - debut);
      debut = 0;
      // La première période compte la compilation des shaders : on l'ignore.
      if (chauffe) return void (chauffe = false);
      onMesure({ images: Math.round(parSeconde), resolution });
      if (!adapter || parSeconde >= 45) return;
      if (resolution > 0.8) {
        resolution = Math.max(0.75, resolution * 0.75);
        tailler();
      } else if (parSeconde < 28) onAbandon();
    }
    function tour(maintenant: number) {
      image = arret ? 0 : requestAnimationFrame(tour);
      peindre(avant ? (maintenant - avant) / 1000 : 0.016);
      avant = maintenant;
      if (!prete) {
        prete = true;
        requestAnimationFrame(onPrete);
      }
      if (!arret) mesurer(maintenant);
    }
    // Rien ne se dessine derrière une fenêtre ouverte ou un décor effacé. Une pause ne compte pas comme une lenteur.
    const accorder = () => {
      cancelAnimationFrame(image);
      image = 0;
      avant = 0;
      debut = 0;
      if (!cachee && !document.querySelector("dialog[open]")) image = requestAnimationFrame(tour);
    };
    pause.current = (c) => {
      cachee = c;
      accorder();
    };
    const perdu = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(image);
      onAbandon();
    };
    const mesureur = new ResizeObserver(() => {
      tailler();
      accorder();
    });
    mesureur.observe(t);
    t.addEventListener("webglcontextlost", perdu);
    document.addEventListener("toggle", accorder, true);
    document.addEventListener("visibilitychange", accorder);
    return () => {
      cancelAnimationFrame(image);
      mesureur.disconnect();
      t.removeEventListener("webglcontextlost", perdu);
      document.removeEventListener("toggle", accorder, true);
      document.removeEventListener("visibilitychange", accorder);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [niveau, mode, ouvert, onPose, gestes, arret, adapter, onPrete, onAbandon, onMesure]);

  useEffect(() => pause.current(!visible), [visible]);

  return <canvas ref={toile} className="absolute inset-0 h-full w-full" />;
}
