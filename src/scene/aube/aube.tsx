"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferGeometry, Float32BufferAttribute, type Mesh, ShaderMaterial, Vector2, Vector3 } from "three";
import { amortir, lisser } from "../gestes";
import type { ProprietesScene } from "../scene";
import { fragment, sommet } from "./shaders";

const DUREE_LEVER = 5;

function creerTriangle(): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  return g;
}

function creerMatiere(complet: boolean): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: sommet,
    fragmentShader: fragment,
    defines: { PAS: complet ? 20 : 12, OCTAVES: complet ? 5 : 4 },
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uTaille: { value: new Vector2(1, 1) },
      uSoleil: { value: new Vector3(0, 0, -1) },
      uLever: { value: 0 },
      uTemps: { value: 0 },
      uHorizon: { value: -0.2 },
      uFocale: { value: 1.4 },
      uRoulis: { value: 0 },
      uAltitude: { value: 1.1 },
    },
  });
}

export default function Aube({ niveau, gestes, arret }: ProprietesScene) {
  const triangle = useMemo(() => creerTriangle(), []);
  const matiere = useMemo(() => creerMatiere(niveau === "complet"), [niveau]);
  useEffect(() => () => triangle.dispose(), [triangle]);
  useEffect(() => () => matiere.dispose(), [matiere]);
  const gl = useThree((s) => s.gl);
  const maillage = useRef<Mesh<BufferGeometry, ShaderMaterial>>(null);
  const etat = useRef({ temps: arret ? DUREE_LEVER : 0, x: 0, y: 0, defilement: 0, fin: 0 });

  useFrame((_, brut) => {
    const delta = Math.min(brut, 0.1);
    const e = etat.current;
    const g = gestes.current;
    e.temps += arret ? 0 : delta;
    e.x = amortir(e.x, g.x, 2.5, delta);
    e.y = amortir(e.y, g.y, 2.5, delta);
    // En bas de page, la caméra redescend au premier plan et le soleil se couche.
    e.fin = amortir(e.fin, g.fin, 5, delta);
    e.defilement = amortir(e.defilement, g.defilement * (1 - g.fin), 5, delta);

    if (!maillage.current) return;
    const u = maillage.current.material.uniforms as Record<string, { value: number }> & {
      uTaille: { value: Vector2 };
      uSoleil: { value: Vector3 };
    };
    gl.getDrawingBufferSize(u.uTaille.value);
    const portrait = u.uTaille.value.x < u.uTaille.value.y;
    const lever = lisser(e.temps / DUREE_LEVER);
    const altitude = 1.09 + e.defilement * 0.1;

    // Hauteur du soleil au-dessus de l'horizon, en radians.
    const hauteur = -0.075 + lever * 0.083 + e.y * 0.012 * lever + e.defilement * 0.2 - e.fin * 0.012;
    const elevation = -Math.acos(1 / altitude) + hauteur;
    const azimut = (portrait ? 0.1 : 0.27) + e.x * (portrait ? 0.12 : 0.22);
    u.uSoleil.value.set(
      Math.sin(azimut) * Math.cos(elevation),
      Math.sin(elevation),
      -Math.cos(azimut) * Math.cos(elevation),
    );
    u.uLever!.value = lisser((hauteur + 0.012) / 0.022);
    u.uTemps!.value = e.temps;
    u.uAltitude!.value = altitude;
    u.uHorizon!.value = (portrait ? -0.17 : -0.27) + e.defilement * 0.28;
    u.uFocale!.value = portrait ? 1.25 : 1.15;
    u.uRoulis!.value = (portrait ? 0.16 : 0.09) * (1 - e.defilement);
  });

  return <mesh ref={maillage} geometry={triangle} material={matiere} frustumCulled={false} />;
}
