"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { EtreRappele } from "@/components/contact/etre-rappele";
import { LienWhatsapp } from "@/components/contact/lien-whatsapp";
import { Icone } from "@/components/ui/icone";
import { navigation } from "@/content/site";
import { useCouleurNavigateur, useMode } from "@/lib/mode";
import { estActive } from "./active";
import { Reglages } from "./reglages";

/** Durée des sorties, la même que dans `navigation.css`. */
const SORTIE = { ferme: 440, part: 560 } as const;

/**
 * Le menu : une enseigne de néons projetée sur un mur, qui se déroule depuis l'îlot.
 * Fermer éteint l'enseigne ; choisir une page fait briller son nom pendant qu'elle se charge derrière.
 */
export function Menu({ whatsapp }: { whatsapp?: string }) {
  const adresse = usePathname();
  const mode = useMode();
  useCouleurNavigateur(mode);
  const fenetre = useRef<HTMLDialogElement>(null);
  const minuterie = useRef(0);
  const [sortie, setSortie] = useState<keyof typeof SORTIE>();
  const [choisi, setChoisi] = useState<string>();

  function ouvrir(bouton: HTMLElement) {
    // La croix prend exactement la place des trois points.
    fenetre.current?.style.setProperty("--droite", `${document.documentElement.clientWidth - bouton.getBoundingClientRect().right}px`);
    fenetre.current?.showModal();
  }
  function quitter(comment: keyof typeof SORTIE) {
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSortie(comment);
    clearTimeout(minuterie.current);
    minuterie.current = window.setTimeout(() => fenetre.current?.close(), calme ? 0 : SORTIE[comment]);
  }
  function suivre(e: MouseEvent, href: string) {
    // Un nouvel onglet laisse le menu ouvert.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    setChoisi(href);
    quitter("part");
  }

  return (
    <>
      <button type="button" aria-label={navigation.ouvrir} aria-haspopup="dialog" onClick={(e) => ouvrir(e.currentTarget)} className="points">
        <i /> <i /> <i />
      </button>
      <dialog
        ref={fenetre}
        aria-label={navigation.menu}
        className="neon zone-nuit"
        data-sortie={sortie}
        onClick={(e) => {
          // Sur ordinateur, le menu est un petit panneau : un clic à côté le ferme.
          const { left, right, bottom } = e.currentTarget.getBoundingClientRect();
          if (e.target === e.currentTarget && (e.clientX < left || e.clientX > right || e.clientY > bottom)) quitter("ferme");
        }}
        onCancel={(e) => {
          // La fenêtre de contact, ouverte par-dessus, garde sa propre touche Échap.
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          quitter("ferme");
        }}
        onClose={(e) => {
          if (e.target !== e.currentTarget) return;
          setSortie(undefined);
          setChoisi(undefined);
        }}
      >
        <button type="button" aria-label={navigation.fermer} onClick={() => quitter("ferme")} className="points neon-fermer" data-ouvert>
          <i /> <i /> <i />
        </button>
        <div className="neon-corps">
          <div className="neon-faisceau" aria-hidden="true" />
          <div className="neon-feuille">
            <nav aria-label={navigation.menu}>
              <ul>
                {[navigation.retour, ...navigation.liens].map(({ href, texte, icone }, i) => (
                  <li key={href} style={{ "--i": i } as CSSProperties} data-choisi={href === choisi}>
                    <Link href={href} onClick={(e) => suivre(e, href)} aria-current={estActive(adresse, href) ? "page" : undefined}>
                      <Icone nom={icone} className="size-6" />
                      <span>{texte}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <Reglages onCameleon={() => quitter("ferme")} />
          </div>
          <div className="neon-tube neon-haut" aria-hidden="true" />
          <div className="neon-tube neon-bas" aria-hidden="true" />
        </div>
        <div className="neon-pied">
          <EtreRappele emplacement="menu" whatsapp={whatsapp} className="bouton-verre w-full" />
          {whatsapp && <LienWhatsapp href={whatsapp} emplacement="menu" />}
        </div>
      </dialog>
    </>
  );
}
