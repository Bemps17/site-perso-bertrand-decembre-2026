"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState, type RefObject } from "react";
import Aube from "./aube/aube";
import type { Gestes } from "./gestes";
import type { Niveau } from "./niveau";

type Mesure = { images: number; resolution: number };

type Props = {
  niveau: Exclude<Niveau, "fixe">;
  gestes: RefObject<Gestes>;
  arret: boolean;
  adapter: boolean;
  onPrete: () => void;
  onAbandon: () => void;
  onMesure: (mesure: Mesure) => void;
};

const DUREE_MESURE = 2;

/** Mesure la fluidité et baisse la résolution si besoin. Ne remonte jamais. */
function Surveillant({
  adapter,
  onPrete,
  onAbandon,
  onMesure,
  onResolution,
}: Omit<Props, "niveau" | "gestes" | "arret"> & { onResolution: (resolution: number) => void }) {
  const gl = useThree((s) => s.gl);
  const suivi = useRef({ images: 0, debut: 0, pret: false, chauffe: true });

  useEffect(() => {
    const toile = gl.domElement;
    const perdu = (e: Event) => {
      e.preventDefault();
      onAbandon();
    };
    const revenir = () => {
      suivi.current.debut = 0;
    };
    toile.addEventListener("webglcontextlost", perdu);
    document.addEventListener("visibilitychange", revenir);
    document.addEventListener("toggle", revenir, true);
    return () => {
      toile.removeEventListener("webglcontextlost", perdu);
      document.removeEventListener("visibilitychange", revenir);
      document.removeEventListener("toggle", revenir, true);
    };
  }, [gl, onAbandon]);

  useFrame(() => {
    const s = suivi.current;
    const maintenant = performance.now() / 1000;
    if (!s.pret) {
      s.pret = true;
      requestAnimationFrame(onPrete);
    }
    if (s.debut === 0) {
      s.debut = maintenant;
      s.images = 0;
      return;
    }
    s.images++;
    const duree = maintenant - s.debut;
    if (duree < DUREE_MESURE) return;

    const images = s.images / duree;
    s.debut = 0;
    // La première période compte la compilation des shaders : on l'ignore.
    if (s.chauffe) {
      s.chauffe = false;
      return;
    }
    const resolution = gl.getPixelRatio();
    onMesure({ images: Math.round(images), resolution });
    if (!adapter || images >= 45) return;
    if (resolution > 0.8) onResolution(Math.max(0.75, resolution * 0.75));
    else if (images < 28) onAbandon();
  });

  return null;
}

export default function Toile({ niveau, gestes, arret, ...suivi }: Props) {
  const complet = niveau === "complet";
  const [resolution, setResolution] = useState(() => Math.min(devicePixelRatio, complet ? 2 : 1.5));
  const [pause, setPause] = useState(false);

  // Une fenêtre en verre recalcule son flou à chaque image : le décor s'arrête derrière elle.
  useEffect(() => {
    const suivre = () => setPause(document.querySelector("dialog[open]") !== null);
    document.addEventListener("toggle", suivre, true);
    return () => document.removeEventListener("toggle", suivre, true);
  }, []);

  return (
    <Canvas
      flat
      frameloop={arret || pause ? "demand" : "always"}
      dpr={resolution}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
      resize={{ scroll: false }}
    >
      <Aube niveau={niveau} gestes={gestes} arret={arret} />
      <Surveillant {...suivi} onResolution={setResolution} />
    </Canvas>
  );
}
