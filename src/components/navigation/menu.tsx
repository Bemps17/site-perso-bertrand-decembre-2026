"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { EtreRappele } from "@/components/contact/etre-rappele";
import { LienWhatsapp } from "@/components/contact/lien-whatsapp";
import { Icone } from "@/components/ui/icone";
import { navigation } from "@/content/site";
import { estActive } from "./active";

/** Le menu du téléphone : tout l'écran, avec les liens en bas, à portée de pouce. */
export function Menu({ whatsapp }: { whatsapp?: string }) {
  const adresse = usePathname();
  const fenetre = useRef<HTMLDialogElement>(null);
  const fermer = () => fenetre.current?.close();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={navigation.ouvrir}
        aria-haspopup="dialog"
        onClick={() => fenetre.current?.showModal()}
        className="-mr-3 grid size-12 place-items-center"
      >
        <Icone nom="menu" className="size-7" />
      </button>
      <dialog ref={fenetre} aria-label={navigation.menu} className="menu-ecran">
        <button type="button" aria-label={navigation.fermer} onClick={fermer} className="ml-auto grid size-12 place-items-center">
          <Icone nom="fermer" className="size-7" />
        </button>
        <nav aria-label={navigation.nom} className="mt-auto">
          <ul className="divide-y divide-white/15">
            {[navigation.retour, ...navigation.liens].map(({ href, texte, icone }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={fermer}
                  aria-current={estActive(adresse, href) ? "page" : undefined}
                  className="flex min-h-16 items-center gap-4 py-3 text-2xl font-bold aria-[current]:text-halo"
                >
                  <Icone nom={icone} className="size-6 text-aube" />
                  {texte}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-8 flex flex-wrap gap-3">
          <EtreRappele emplacement="menu" whatsapp={whatsapp} />
          {whatsapp && <LienWhatsapp href={whatsapp} emplacement="menu" />}
        </div>
      </dialog>
    </div>
  );
}
