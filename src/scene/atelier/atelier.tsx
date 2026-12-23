"use client";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  Color,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  PlaneGeometry,
  Scene as SceneTrois,
  Shape,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
  type WebGLRenderer,
} from "three";
import { prototypes } from "@/content/prototypes";
import { amortir } from "../gestes";
import type { ProprietesScene } from "../scene";
import { ordinateur, telephone, type Piece } from "./plans";

const EPAISSEUR = 0.045;
const FORMAT_PHOTO = 1.6;
const DUREE = 1.9;
const DECALAGE = 0.17;

function plaque({ l, h, rayon = 0.06 }: Piece): ExtrudeGeometry {
  const x = l / 2;
  const y = h / 2;
  const r = Math.min(rayon, x, y);
  const s = new Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new ExtrudeGeometry(s, {
    depth: EPAISSEUR,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 2,
    curveSegments: 10,
  });
  const uv = g.attributes.uv!;
  // La photo garde ses proportions : on la recadre, on ne l'étire pas.
  const rapport = l / h / FORMAT_PHOTO;
  const u = Math.min(1, rapport) / l;
  const v = Math.min(1, 1 / rapport) / h;
  const [cx, cy] = rapport < 1 ? [0.56, 0.5] : [0.5, 0.4];
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u + cx, uv.getY(i) * v + cy);
  return g;
}

/** Écrit un mot sur une texture, avec la police du site. */
function ecrire(piece: Piece, couleur: string): CanvasTexture {
  const echelle = 420;
  const toile = document.createElement("canvas");
  toile.width = Math.round(piece.l * echelle);
  toile.height = Math.round(piece.h * echelle);
  const c = toile.getContext("2d")!;
  const police = getComputedStyle(document.body).fontFamily;
  const centre = piece.genre === "action";
  c.font = `600 ${(piece.corps ?? 0.12) * echelle}px ${police}`;
  c.fillStyle = couleur;
  c.textBaseline = "middle";
  c.textAlign = centre ? "center" : "left";
  const marge = piece.genre === "verre" ? 0.12 * echelle : 0;
  c.fillText(prototypes.maquette[piece.texte!], centre ? toile.width / 2 : marge, toile.height / 2);
  const t = new CanvasTexture(toile);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Ce que le verre reflète : la nuit, une bande d'aube et un reflet froid. */
function creerReflets(gl: WebGLRenderer): { texture: Texture; liberer: () => void } {
  const scene = new SceneTrois();
  const cube = new BoxGeometry(1, 1, 1);
  const ajouter = (couleur: string, force: number, p: [number, number, number], t: [number, number, number]) => {
    const m = new Mesh(cube, new MeshBasicMaterial({ color: new Color(couleur).multiplyScalar(force), side: BackSide }));
    m.position.set(...p);
    m.scale.set(...t);
    scene.add(m);
  };
  ajouter("#0b0916", 1, [0, 0, 0], [30, 30, 30]);
  ajouter("#ff8a3c", 16, [9, -2, -6], [0.6, 3, 12]);
  ajouter("#ffc38a", 9, [2, -7, 5], [12, 0.4, 2]);
  ajouter("#8f8cff", 3.5, [-9, 5, 6], [0.5, 8, 5]);
  const generateur = new PMREMGenerator(gl);
  const cible = generateur.fromScene(scene, 0.03);
  generateur.dispose();
  scene.traverse((o) => o instanceof Mesh && o.material.dispose());
  cube.dispose();
  return { texture: cible.texture, liberer: () => cible.dispose() };
}

function sortie(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, t)) * (1 - Math.max(0, t));
}

type EtatPiece = { piece: Piece; reflets: Texture; photo: Texture };

function PieceDuSite({ piece, reflets, photo }: EtatPiece) {
  const forme = useMemo(() => plaque(piece), [piece]);
  const plan = useMemo(() => new PlaneGeometry(piece.l, piece.h), [piece]);
  const mots = useMemo(
    () => (piece.texte ? ecrire(piece, piece.genre === "action" ? "#07060d" : "#f2eff7") : null),
    [piece],
  );
  useEffect(
    () => () => {
      forme.dispose();
      plan.dispose();
      mots?.dispose();
    },
    [forme, plan, mots],
  );

  return (
    <>
      {piece.genre === "image" && (
        <mesh geometry={forme}>
          <meshBasicMaterial attach="material-0" map={photo} toneMapped={false} />
          <meshStandardMaterial attach="material-1" color="#2a1d33" envMap={reflets} roughness={0.2} metalness={0.6} />
        </mesh>
      )}
      {piece.genre === "action" && (
        <mesh geometry={forme}>
          <meshBasicMaterial color="#f97316" toneMapped={false} />
        </mesh>
      )}
      {(piece.genre === "verre" || piece.genre === "page") && (
        <mesh geometry={forme}>
          <meshStandardMaterial
            attach="material-0"
            color={piece.genre === "page" ? "#191330" : "#3a2f58"}
            envMap={reflets}
            envMapIntensity={0.9}
            roughness={0.16}
            metalness={0.35}
            transparent
            opacity={piece.genre === "page" ? 0.6 : 0.5}
          />
          {/* La tranche accroche la lumière : c'est elle qui dessine le verre. */}
          <meshStandardMaterial attach="material-1" color="#ffd9b8" envMap={reflets} envMapIntensity={1.6} roughness={0.12} metalness={1} />
        </mesh>
      )}
      {mots && (
        <mesh geometry={plan} position-z={EPAISSEUR + 0.02} renderOrder={2}>
          <meshBasicMaterial map={mots} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </>
  );
}

export default function Atelier({ gestes, arret }: ProprietesScene) {
  const gl = useThree((s) => s.gl);
  const portrait = useThree((s) => s.size.width < s.size.height);
  const largeur = useThree((s) => s.viewport.width);
  const pieces = portrait ? telephone : ordinateur;

  const photo = useLoader(TextureLoader, "/media/prototypes/aube-vignette.webp");
  const reflets = useMemo(() => creerReflets(gl), [gl]);
  useEffect(() => reflets.liberer, [reflets]);

  const site = useRef<Group>(null);
  const groupes = useRef<(Group | null)[]>([]);
  const etat = useRef({ temps: arret ? 60 : 0, x: 0, y: 0, defilement: 0 });

  useFrame((_, brut) => {
    const delta = Math.min(brut, 0.1);
    const e = etat.current;
    const g = gestes.current;
    e.temps += arret ? 0 : delta;
    e.x = amortir(e.x, g.x, 3, delta);
    e.y = amortir(e.y, g.y, 3, delta);
    e.defilement = amortir(e.defilement, g.defilement, 5, delta);
    const d = e.defilement;

    const s = site.current;
    if (s) {
      const flotte = arret ? 0 : e.temps;
      const recul = portrait ? 1 - d * 0.22 : Math.min(1, largeur / 9.6);
      s.scale.setScalar(recul);
      s.position.set(
        portrait ? 0.08 + d * 0.3 : largeur * 0.22,
        (portrait ? -1.3 + d * 2.05 : 0) + Math.sin(flotte * 0.6) * 0.035,
        0,
      );
      s.rotation.set(
        (portrait ? -0.16 : 0.06) - e.y * 0.12 + Math.sin(flotte * 0.45) * 0.012,
        (portrait ? -0.3 : -0.32) + e.x * 0.22 - d * (portrait ? 0.3 : 0.42),
        portrait ? 0.05 : 0.015,
      );
    }

    pieces.forEach((p, i) => {
      const objet = groupes.current[i];
      if (!objet) return;
      const t = sortie((e.temps - 0.15 - i * DECALAGE) / DUREE);
      const reste = 1 - t;
      objet.visible = t > 0;
      objet.position.set(
        p.x + p.de[0] * reste,
        p.y + p.de[1] * reste,
        // Au défilement, les couches s'écartent et montrent comment le site est fait.
        p.z * (1 + d * (portrait ? 3 : 4.5)) + p.de[2] * reste,
      );
      objet.rotation.set(p.de[1] * reste * 0.35, -p.de[0] * reste * 0.35, p.de[0] * reste * 0.12);
    });
  });

  return (
    <>
      <directionalLight color="#ff9a55" intensity={5} position={[6, -1, -3]} />
      <directionalLight color="#b9b4ff" intensity={0.7} position={[-4, 5, 6]} />
      <group ref={site}>
        {pieces.map((piece, i) => (
          <group
            key={`${portrait}-${i}`}
            ref={(o) => {
              groupes.current[i] = o;
            }}
          >
            <PieceDuSite piece={piece} reflets={reflets.texture} photo={photo} />
          </group>
        ))}
      </group>
    </>
  );
}
