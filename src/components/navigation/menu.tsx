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
import { useBalayage } from "./balayage";
import { Reglages } from "./reglages";

/** Durée des sorties, la même que dans `navigation.css`. */
const SORTIE = { ferme: 260, part: 560 } as const;

/**
 * Le menu. Sur téléphone, un mur de lumière en plein écran : il se ferme à la croix ou en le balayant sur le côté.
 * Choisir une page fait briller son nom pendant qu'elle se charge derrière.
 * Sur ordinateur, où les pages sont dans la barre, il ne garde que les réglages, dans un petit panneau.
 */
export function Menu({ whatsapp, blog }: { whatsapp?: string; blog: boolean }) {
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
  const balayage = useBalayage(() => fenetre.current?.close());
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
        {...balayage}
        aria-label={navigation.menu}
        className="neon zone-nuit"
        data-sortie={sortie}
        onClick={(e) => {
          // Sur ordinateur, le menu est un petit panneau : un clic à côté le ferme.
          const { left, right, bottom } = e.currentTarget.getBoundingClientRect();
          if (innerWidth >= 1024 && e.target === e.currentTarget && (e.clientX < left || e.clientX > right || e.clientY > bottom)) quitter("ferme");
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
        <div className="mur" aria-hidden="true" />
        <div className="neon-corps">
          <nav aria-label={navigation.menu}>
            <ul>
              {[navigation.retour, ...navigation.liens].map(({ href, texte, icone }, i) => (
                <li key={href} style={{ "--i": i } as CSSProperties} data-choisi={href === choisi}>
                  <Link href={href} draggable={false} onClick={(e) => suivre(e, href)} aria-current={estActive(adresse, href) ? "page" : undefined}>
                    <Icone nom={icone} className="size-6" />
                    <span>{texte}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Reglages>
            {blog && (
              <Link href={navigation.blog.href} draggable={false} onClick={(e) => suivre(e, navigation.blog.href)} aria-current={estActive(adresse, navigation.blog.href) ? "page" : undefined} className="lien-blog">
                <Icone nom={navigation.blog.icone} />
                {navigation.blog.texte}
              </Link>
            )}
          </Reglages>
        </div>
        <div className="neon-pied">
          <EtreRappele emplacement="menu" whatsapp={whatsapp} className="bouton-verre w-full" />
          {whatsapp && <LienWhatsapp href={whatsapp} emplacement="menu" />}
        </div>
      </dialog>
    </>
  );
}
