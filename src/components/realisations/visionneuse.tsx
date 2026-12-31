"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Icone } from "@/components/ui/icone";
import { pageRealisations as textes, type Capture } from "@/content/realisations";

/**
 * Agrandit les captures d'une fiche en plein écran. Tout bouton `data-vue="n"` placé dedans ouvre la capture n.
 * On passe de l'une à l'autre en glissant ; toucher la capture la grossit, la toucher encore la remet en entier.
 */
export function Visionneuse({ images, children }: { images: readonly Capture[]; children: ReactNode }) {
  const fenetre = useRef<HTMLDialogElement>(null);
  const piste = useRef<HTMLUListElement>(null);
  const [ouverte, setOuverte] = useState(false);
  const [rang, setRang] = useState(0);
  const [zoom, setZoom] = useState(false);
  const surImage = useRef(false);

  // La capture quittée devient inerte : la suivante prend la main, pour que les flèches répondent toujours.
  useEffect(() => {
    if (surImage.current) piste.current?.children[rang]?.querySelector("button")?.focus({ preventScroll: true });
  }, [rang]);

  function aller(vers: number, behavior: ScrollBehavior = "smooth") {
    if (vers < 0 || vers >= images.length) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    piste.current?.scrollTo({ left: vers * piste.current.clientWidth, behavior: calme ? "instant" : behavior });
  }
  function ouvrir(e: MouseEvent) {
    const bouton = (e.target as Element).closest<HTMLElement>("[data-vue]");
    if (!bouton) return;
    const vers = Number(bouton.dataset.vue);
    setOuverte(true);
    setRang(vers);
    fenetre.current?.showModal();
    // Les captures arrivent dans la page juste après : on se place alors sur la bonne.
    requestAnimationFrame(() => requestAnimationFrame(() => aller(vers, "instant")));
  }
  function grossir(e: MouseEvent<HTMLButtonElement>) {
    const vue = e.currentTarget.parentElement!;
    const cadre = e.currentTarget.getBoundingClientRect();
    // L'endroit touché reste au centre de l'écran.
    const x = (e.clientX - cadre.left) / cadre.width || 0.5;
    const y = (e.clientY - cadre.top) / cadre.height || 0.5;
    setZoom(!zoom);
    if (!zoom)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => vue.scrollTo(x * vue.scrollWidth - vue.clientWidth / 2, y * vue.scrollHeight - vue.clientHeight / 2)),
      );
  }

  return (
    <>
      <div className="contents" onClick={ouvrir}>
        {children}
      </div>
      <dialog
        ref={fenetre}
        aria-label={textes.visionneuse}
        className="visionneuse zone-nuit"
        onClose={() => {
          setOuverte(false);
          setZoom(false);
        }}
        onKeyDown={(e) => {
          const sens = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!sens) return;
          e.preventDefault();
          // Grossie, la capture se parcourt avec les flèches.
          const vue = piste.current?.children[rang];
          if (zoom) vue?.scrollBy({ left: (sens * vue.clientWidth) / 4 });
          else aller(rang + sens);
        }}
      >
        <ul
          ref={piste}
          className="visionneuse-piste"
          onScroll={(e) => {
            if (e.target !== e.currentTarget) return;
            const vu = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
            if (vu === rang) return;
            surImage.current = e.currentTarget.contains(document.activeElement);
            setRang(vu);
            setZoom(false);
          }}
        >
          {ouverte &&
            images.map((c, i) => (
              <li key={c.fichier} data-zoom={zoom && i === rang} inert={i !== rang}>
                <button type="button" onClick={grossir} aria-pressed={zoom && i === rang} aria-label={`${textes.grossir} : ${c.alt}`}>
                  <Image
                    src={c.fichier}
                    alt=""
                    width={c.largeur}
                    height={c.hauteur}
                    sizes={c.largeur > c.hauteur ? "(min-width: 768px) 100vw, 250vw" : "(min-width: 768px) 60vw, 100vw"}
                    loading={Math.abs(i - rang) < 2 ? "eager" : "lazy"}
                    style={{ "--l": c.largeur, "--h": c.hauteur } as React.CSSProperties}
                  />
                </button>
              </li>
            ))}
        </ul>
        <div className="visionneuse-barre">
          <button type="button" onClick={() => fenetre.current?.close()} aria-label={textes.fermer} className="bouton-verre size-12 p-0">
            <Icone nom="fermer" />
          </button>
          <p aria-live="polite" className="tabular-nums">
            <span className="sr-only">{images[rang]?.alt} </span>
            {rang + 1} / {images.length}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => aller(rang - 1)}
              aria-disabled={rang === 0}
              aria-label={textes.precedente}
              className="bouton-verre size-12 p-0 aria-disabled:opacity-40"
            >
              <Icone nom="precedent" />
            </button>
            <button
              type="button"
              onClick={() => aller(rang + 1)}
              aria-disabled={rang === images.length - 1}
              aria-label={textes.prochaine}
              className="bouton-verre size-12 p-0 aria-disabled:opacity-40"
            >
              <Icone nom="suivant" />
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
