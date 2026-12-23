"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { EtreRappele } from "@/components/contact/etre-rappele";
import { usePorteVisible } from "@/components/contact/porte-visible";
import { Icone, type NomIcone } from "@/components/ui/icone";
import { contact } from "@/content/contact";
import { navigation } from "@/content/site";
import { mesurer } from "@/lib/mesure";
import { estActive } from "./active";

const ligne = "coins-bouton flex min-h-13 items-center gap-4 px-4 text-lg font-semibold hover:bg-white/10 aria-[current]:bg-white/10";

/** Navigation au pouce, sur téléphone : quatre destinations, « Rappel » au centre, le reste derrière les trois points. */
export function Onglets({ whatsapp }: { whatsapp?: string }) {
  const adresse = usePathname();
  const plein = !usePorteVisible();
  const menu = useRef<HTMLElement>(null);
  const fermer = () => menu.current?.hidePopover();
  const [accueil, projets, devis] = navigation.onglets;

  const lien = ({ href, onglet, icone }: { href: string; onglet: string; icone: NomIcone }) => (
    <Link href={href} aria-current={estActive(adresse, href) ? "page" : undefined} className="onglet">
      <Icone nom={icone} className="size-6" />
      {onglet}
    </Link>
  );

  return (
    <>
      <nav aria-label={navigation.nom} data-plein={plein} className="barre-onglets verre md:hidden">
        {lien(accueil)}
        {lien(projets)}
        <EtreRappele emplacement="barre_mobile" whatsapp={whatsapp} onglet />
        {lien(devis)}
        <button
          type="button"
          popoverTarget="plus"
          data-actif={navigation.plus.some(({ href }) => estActive(adresse, href))}
          className="onglet"
        >
          <Icone nom="plus" className="size-6" />
          {navigation.ouvrirPlus}
        </button>
      </nav>
      <nav ref={menu} id="plus" aria-label={navigation.ouvrirPlus} popover="auto" className="menu-plus verre">
        <ul className="grid gap-1">
          {navigation.plus.map(({ href, texte, icone }) => (
            <li key={href}>
              <Link href={href} onClick={fermer} aria-current={estActive(adresse, href) ? "page" : undefined} className={ligne}>
                <Icone nom={icone} className="size-6 text-aube" />
                {texte}
              </Link>
            </li>
          ))}
          {whatsapp && (
            <li>
              <a
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  mesurer("whatsapp_clique", { emplacement: "menu" });
                  fermer();
                }}
                className={ligne}
              >
                <Icone nom="whatsapp" className="size-6 text-aube" />
                {contact.ecrireWhatsapp}
              </a>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
}
