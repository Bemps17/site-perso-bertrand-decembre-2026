"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icone } from "@/components/ui/icone";
import { reveil as textes } from "@/content/a-propos/reveil";
import { REEL, REVE } from "./portrait-reperes";
import type { Scene } from "./portrait-scene";

const charger = () => import("./portrait-scene");
const precharger = () => void charger().catch(() => {});

/** Le temps de reconnaître le portrait en grand, avant qu'il mue. */
const PAUSE = 1500;

/**
 * La photo, touchée, s'agrandit en plein écran. Les lunettes, où passe un reflet, la changent en photo réelle : une surprise, sans bouton visible.
 * Sans carte graphique, une image remplace l'autre en fondu ; en mouvement réduit, d'un coup.
 */
export function PortraitReveil({ alt, children }: { alt: string; children: ReactNode }) {
  const bouton = useRef<HTMLButtonElement>(null);
  const fenetre = useRef<HTMLDialogElement>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene>(null);
  const [vue, setVue] = useState<"photo" | "mue" | null>(null);
  const ouvert = vue !== null;
  const [rendu, setRendu] = useState<"attente" | "scene" | "images">("attente");
  const [reel, setReel] = useState(false);
  const [rentre, setRentre] = useState(false);
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    if (!vue) return;
    let fini = false;
    let mue: ReturnType<typeof setTimeout>;
    let finDeMue = Infinity;
    function montrer(facon: "scene" | "images") {
      if (fini) return;
      setRendu(facon);
      clearTimeout(mue);
      if (vue === "photo") return;
      mue = setTimeout(() => {
        scene.current?.viser(true);
        setReel(true);
        finDeMue = performance.now() + 3000;
      }, PAUSE);
    }
    // Un téléphone chargé peut couper le dessin en route : la mue reprend une fois, plus légère, avant de se contenter des images.
    function perdre() {
      if (fini) return;
      if (vue === "photo" || essai > 0 || performance.now() > finDeMue) return setRendu("images");
      setReel(false);
      setRendu("attente");
      setEssai(1);
    }
    // Les effets allégés ne la retirent pas : elle est courte, et la personne vient de la demander.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) mue = setTimeout(() => montrer("images"));
    else
      charger()
        .then(({ creerScene }) =>
          creerScene(
            toile.current!,
            () => bouton.current!.querySelector("[data-portrait]")!.getBoundingClientRect(),
            () => cadre.current!.getBoundingClientRect(),
            cadre.current!.querySelector<HTMLElement>(".reveil-neon")!,
            essai > 0 ? 1 : vue === "mue" ? 2 : 2.5,
            () => montrer("scene"),
            perdre,
          ),
        )
        .then((s) => {
          if (fini) s?.arreter();
          else if (s) scene.current = s;
          else if (essai > 0) montrer("images");
          else setEssai(1);
        })
        .catch(() => montrer("images"));
    return () => {
      fini = true;
      clearTimeout(mue);
      scene.current?.arreter();
      scene.current = null;
    };
  }, [vue, essai]);

  function ouvrir(choix: "photo" | "mue") {
    setVue(choix);
    setRendu("attente");
    setReel(false);
    setRentre(false);
    setEssai(0);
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
    // Dans la même image : le portrait de la page reparaît et la fenêtre s'en va. Sinon, il manque un instant.
    bouton.current?.removeAttribute("data-parti");
    fenetre.current?.close();
  }

  return (
    <>
      <button
        ref={bouton}
        type="button"
        className="reveil-bouton"
        data-parti={(ouvert && rendu === "scene") || undefined}
        aria-label={`${textes.agrandir} : ${alt}`}
        onPointerEnter={precharger}
        onClick={() => ouvrir("photo")}
      >
        {children}
      </button>
      <button type="button" className="reveil-lunettes" aria-label={textes.inviter} onPointerEnter={precharger} onClick={() => ouvrir("mue")}>
        <span className="reveil-verre" />
        <span className="reveil-verre" />
        <span className="reveil-eclat" />
      </button>
      <dialog
        ref={fenetre}
        aria-label={vue === "photo" ? alt : textes.fenetre}
        className="reveil zone-nuit"
        data-vue={vue ?? undefined}
        data-rendu={rendu}
        data-reel={(reel && !rentre) || undefined}
        data-rentre={rentre || undefined}
        onCancel={(e) => {
          e.preventDefault();
          void fermer();
        }}
        onClose={() => setVue(null)}
      >
        {ouvert && (
          <>
            <div ref={cadre} className="reveil-cadre" onClick={vue === "mue" ? basculer : fermer}>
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
            <canvas key={essai} ref={toile} aria-hidden="true" className="reveil-toile" />
            {vue === "mue" && (
              <div className="reveil-texte" aria-live="polite">
                <div key={reel ? "reel" : "reve"} className="reveil-mots">
                  <p className="titre-section">{reel ? textes.reel.titre : textes.reve.titre}</p>
                  <p className="mt-3 text-xl text-pretty">{reel ? textes.reel.texte : textes.reve.texte}</p>
                </div>
              </div>
            )}
            <div className="reveil-barre">
              <button type="button" onClick={fermer} aria-label={textes.fermer} className="bouton-verre size-12 p-0">
                <Icone nom="fermer" />
              </button>
              {vue === "mue" && (
                <button type="button" onClick={basculer} className="bouton-verre">
                  <Icone nom="voir" />
                  {reel ? textes.versReve : textes.versReel}
                </button>
              )}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
