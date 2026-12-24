"use client";

import { Car, Croissant, Leaf, Scissors } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { arrivee } from "@/content/accueil";
import { metiers } from "@/content/accueil/metiers";
import { decor, NEUTRE } from "@/scene/decor";

const DESSINS = { boulangerie: Croissant, paysagiste: Leaf, coiffure: Scissors, garage: Car } as const;
const PAUSE = 2600;

/** Un site miniature qui change de peau et de disposition selon le métier. La lumière du décor change avec lui. */
export function Vitrine() {
  const [choix, setChoix] = useState(0);
  const cadre = useRef<HTMLDivElement>(null);
  const visite = useRef(0);
  const metier = metiers[choix] ?? metiers[0];
  const Dessin = DESSINS[metier.cle];

  useEffect(() => {
    decor.teinte = metier.teinte;
  }, [metier]);

  // Fait le tour des métiers une seule fois, puis attend qu'on le touche.
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let n = 0;
      visite.current = window.setInterval(() => {
        setChoix(++n % metiers.length);
        if (n === metiers.length) clearInterval(visite.current);
      }, PAUSE);
    }
    return () => {
      clearInterval(visite.current);
      decor.teinte = NEUTRE;
    };
  }, []);

  // L'astre se lève derrière la vitrine sur téléphone, sous les textes sur ordinateur : jamais derrière un mot.
  useEffect(() => {
    const section = cadre.current!.closest("section")!;
    const textes = section.querySelector("[data-textes]")!;
    const placer = () => {
      const portrait = innerWidth < innerHeight;
      const bas = textes.getBoundingClientRect().bottom + scrollY;
      // Écran trop bas pour montrer l'astre sous le texte : il reste sous le bord, on ne voit que sa lueur.
      const couche = bas + 75 < innerHeight * 0.92 ? Math.min(bas + 150, innerHeight * 0.92) : innerHeight * 1.12;
      const y = portrait ? cadre.current!.parentElement!.offsetTop : couche;
      decor.y = y;
      document.documentElement.style.setProperty("--astre", `${Math.round(y)}px`);
    };
    const mesureur = new ResizeObserver(placer);
    mesureur.observe(section);
    mesureur.observe(textes);
    return () => {
      mesureur.disconnect();
      decor.y = undefined;
    };
  }, []);

  const style = { "--m-couleur": metier.couleur, "--m-fond": metier.fond, "--m-encre": metier.encre } as CSSProperties;
  return (
    <div className="vitrine-bloc">
      <div ref={cadre} className="vitrine" data-metier={metier.cle} style={style} aria-hidden="true">
        <div className="vitrine-barre">
          <i /> <i /> <i />
        </div>
        <div className="vitrine-page">
          <div className="vitrine-image">
            <Dessin key={metier.cle} strokeWidth={1.4} />
          </div>
          <div className="vitrine-texte">
            <b>{metier.titre}</b>
            <span>{metier.bouton}</span>
          </div>
          {metier.modules.map((m, i) => (
            <div key={i} className="vitrine-module" style={{ "--i": i } as CSSProperties}>
              {m}
            </div>
          ))}
        </div>
      </div>
      <div className="metiers" role="group" aria-label={arrivee.choisir}>
        {metiers.map((m, i) => {
          const Signe = DESSINS[m.cle];
          return (
            <button
              key={m.cle}
              type="button"
              aria-pressed={i === choix}
              onClick={() => {
                clearInterval(visite.current);
                setChoix(i);
              }}
            >
              <Signe aria-hidden="true" className="size-5 shrink-0" />
              <span>{m.nom}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
