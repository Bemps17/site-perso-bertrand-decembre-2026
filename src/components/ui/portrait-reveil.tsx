"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icone } from "@/components/ui/icone";
import { reveil as textes } from "@/content/a-propos/reveil";
import { REEL, REVE } from "./portrait-reperes";
import type { Scene } from "./portrait-scene";

const charger = () => import("./portrait-scene");

/** Le temps de reconnaître le portrait en grand, avant qu'il mue. */
const PAUSE = 1500;

/**
 * Touché, le portrait s'agrandit en plein écran et se change en photo réelle.
 * Sans carte graphique, ou en effets allégés, une image remplace l'autre en fondu ; en mouvement réduit, d'un coup.
 */
export function PortraitReveil({ children }: { children: ReactNode }) {
  const bouton = useRef<HTMLButtonElement>(null);
  const fenetre = useRef<HTMLDialogElement>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene>(null);
  const [ouvert, setOuvert] = useState(false);
  const [rendu, setRendu] = useState<"attente" | "scene" | "images">("attente");
  const [reel, setReel] = useState(false);
  const [rentre, setRentre] = useState(false);

  useEffect(() => {
    if (!ouvert) return;
    let fini = false;
    let mue: ReturnType<typeof setTimeout>;
    function montrer(facon: "scene" | "images") {
      if (fini) return;
      setRendu(facon);
      clearTimeout(mue);
      mue = setTimeout(() => {
        scene.current?.viser(true);
        setReel(true);
      }, PAUSE);
    }
    const simple = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.effets === "legers";
    if (simple) mue = setTimeout(() => montrer("images"));
    else
      charger()
        .then(({ creerScene }) =>
          creerScene(
            toile.current!,
            () => bouton.current!.querySelector("[data-portrait]")!.getBoundingClientRect(),
            () => cadre.current!.getBoundingClientRect(),
            () => montrer("scene"),
            () => !fini && setRendu("images"),
          ),
        )
        .then((s) => {
          if (fini) s?.arreter();
          else if (s) scene.current = s;
          else montrer("images");
        })
        .catch(() => montrer("images"));
    return () => {
      fini = true;
      clearTimeout(mue);
      scene.current?.arreter();
      scene.current = null;
    };
  }, [ouvert]);

  function ouvrir() {
    setOuvert(true);
    setRendu("attente");
    setReel(false);
    setRentre(false);
    fenetre.current?.showModal();
  }
  function basculer() {
    scene.current?.viser(!reel);
    setReel(!reel);
  }
  async function fermer() {
    if (rentre) return;
    setRentre(true);
    if (rendu === "scene") await scene.current?.rentrer();
    fenetre.current?.close();
  }

  return (
    <>
      <button
        ref={bouton}
        type="button"
        className="reveil-bouton"
        data-parti={(ouvert && rendu === "scene") || undefined}
        onPointerEnter={() => void charger().catch(() => {})}
        onClick={ouvrir}
      >
        {children}
        <span className="bouton-verre reveil-invite">
          <Icone nom="voir" />
          {textes.inviter}
        </span>
      </button>
      <dialog
        ref={fenetre}
        aria-label={textes.fenetre}
        className="reveil zone-nuit"
        data-rendu={rendu}
        data-reel={(reel && !rentre) || undefined}
        data-rentre={rentre || undefined}
        onCancel={(e) => {
          e.preventDefault();
          void fermer();
        }}
        onClose={() => setOuvert(false)}
      >
        {ouvert && (
          <>
            <div ref={cadre} className="reveil-cadre" onClick={basculer}>
              <Image src="/media/bertrand/halo.webp" alt="" width={480} height={480} unoptimized className="halo reveil-neon" />
              <Image src={REVE.fichier} alt="" width={REVE.largeur} height={REVE.hauteur} unoptimized className="reveil-image reveil-reve fondu-portrait" />
              <Image
                src={REEL.fichier}
                alt=""
                width={REEL.largeur}
                height={REEL.hauteur}
                unoptimized
                className="reveil-image reveil-reel"
                style={
                  {
                    left: `${(REEL.x / REVE.largeur) * 100}%`,
                    top: `${(REEL.y / REVE.hauteur) * 100}%`,
                    width: `${((REEL.largeur * REEL.echelle) / REVE.largeur) * 100}%`,
                  } as CSSProperties
                }
              />
            </div>
            <canvas ref={toile} aria-hidden="true" className="reveil-toile" />
            <div className="reveil-texte" aria-live="polite">
              <div key={reel ? "reel" : "reve"} className="reveil-mots">
                <p className="titre-section">{reel ? textes.reel.titre : textes.reve.titre}</p>
                <p className="mt-3 text-xl text-pretty">{reel ? textes.reel.texte : textes.reve.texte}</p>
              </div>
            </div>
            <div className="reveil-barre">
              <button type="button" onClick={fermer} aria-label={textes.fermer} className="bouton-verre size-12 p-0">
                <Icone nom="fermer" />
              </button>
              <button type="button" onClick={basculer} className="bouton-verre">
                <Icone nom="voir" />
                {reel ? textes.versReve : textes.versReel}
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
