"use client";

import { BedDouble, Car, Croissant, HeartHandshake, HeartPulse, Leaf, Scissors, ShoppingBag, Sparkles, UtensilsCrossed, Zap } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icone } from "@/components/ui/icone";
import { arrivee } from "@/content/accueil";
import { metiers, TOUR } from "@/content/accueil/metiers";
import { mesurer } from "@/lib/mesure";
import { decor, NEUTRE } from "@/scene/decor";

const DESSINS = { boulangerie: Croissant, paysagiste: Leaf, coiffure: Scissors, garage: Car, electricien: Zap, restaurant: UtensilsCrossed, boutique: ShoppingBag, kine: HeartPulse, gite: BedDouble, association: HeartHandshake, autre: Sparkles } as const;
const PAUSE = 2600;

/** Un site miniature qui change de peau et de disposition selon le métier. La lumière du décor change avec lui. */
export function Vitrine() {
  const [choix, setChoix] = useState(0);
  const cadre = useRef<HTMLDivElement>(null);
  const rangee = useRef<HTMLDivElement>(null);
  const visite = useRef(0);
  const metier = metiers[choix] ?? metiers[0];
  const Dessin = DESSINS[metier.cle];

  useEffect(() => {
    decor.teinte = metier.teinte;
  }, [metier]);

  // Garde le métier choisi au milieu de la rangée, sans jamais bouger la page.
  useEffect(() => {
    const liste = rangee.current!;
    const bouton = liste.children[choix] as HTMLElement;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    liste.scrollTo({ left: bouton.offsetLeft - (liste.clientWidth - bouton.offsetWidth) / 2, behavior: calme ? "instant" : "smooth" });
  }, [choix]);

  // Fait le tour des premiers métiers une seule fois, puis attend qu'on le touche.
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let n = 0;
      visite.current = window.setInterval(() => {
        setChoix(++n % TOUR);
        if (n === TOUR) clearInterval(visite.current);
      }, PAUSE);
    }
    return () => {
      clearInterval(visite.current);
      decor.teinte = NEUTRE;
    };
  }, []);

  // L'astre se lève entre les textes et la vitrine sur téléphone, sous les textes sur ordinateur : jamais derrière un mot.
  useEffect(() => {
    const section = cadre.current!.closest("section")!;
    const textes = section.querySelector("[data-textes]")!;
    const placer = () => {
      const bas = textes.getBoundingClientRect().bottom + scrollY;
      // Le cadre serré des lignes, pas celui du bloc.
      const lignes = document.createRange();
      lignes.selectNodeContents(textes);
      const { left, top, right } = lignes.getBoundingClientRect();
      decor.texte = [left, top + scrollY, right, bas];
      if (innerWidth < innerHeight) {
        const vitrine = cadre.current!.parentElement!.offsetTop;
        decor.vitrine = vitrine;
        decor.rayon = Math.min(74, Math.max(36, (vitrine - bas) * 0.38));
        // Au milieu de l'espace. S'il est trop petit, l'astre descend derrière la vitrine.
        decor.y = Math.max(bas + decor.rayon * 1.15, (bas + vitrine) / 2);
      } else {
        decor.vitrine = undefined;
        decor.rayon = Math.min(92, innerHeight * 0.095);
        const y = bas + decor.rayon * 1.6;
        // Écran trop bas pour montrer l'astre sous le texte : on ne voit que sa lueur.
        decor.y = y + decor.rayon * 0.6 < innerHeight ? y : innerHeight * 1.2;
      }
      // L'image fixe a son propre astre, de taille constante : il se cale un peu plus bas si besoin.
      document.documentElement.style.setProperty("--astre", `${Math.round(Math.max(decor.y, bas + innerHeight * 0.075))}px`);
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
      <div ref={cadre} className="vitrine" data-metier={metier.cle} data-forme={metier.forme} style={style} aria-hidden="true">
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
      <div ref={rangee} className="metiers" role="group" aria-label={arrivee.choisir}>
        {metiers.map((m, i) => {
          const Signe = DESSINS[m.cle];
          return (
            <button
              key={m.cle}
              type="button"
              title={m.nom}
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
      <div className="metiers-note">
        {metier.cle === "autre" ? (
          <Link href="/devis" className="bouton-verre">
            {arrivee.devis}
            <Icone nom="avancer" />
          </Link>
        ) : metier.exemple ? (
          <a href={metier.exemple} target="_blank" rel="noopener" className="bouton-verre" onClick={() => mesurer("demo_ouverte", { slug: metier.cle })}>
            {arrivee.essayer}
            <Icone nom="dehors" />
          </a>
        ) : (
          <span>{arrivee.exemples}</span>
        )}
      </div>
    </div>
  );
}
