"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { EtreRappele } from "@/components/contact/etre-rappele";
import { usePorteVisible } from "@/components/contact/porte-visible";
import { InterrupteurMode } from "@/components/ui/interrupteur";
import { Logo } from "@/components/ui/logo";
import { navigation } from "@/content/site";
import { estActive } from "./active";
import { BoutonCameleon } from "./cameleon-bouton";
import { Menu } from "./menu";
import { useSensDefilement } from "./sens-defilement";

const MOITIES = [navigation.liens.slice(0, 2), navigation.liens.slice(2)];

/**
 * Le menu du haut : le logo BF, seul à gauche, ramène à l'accueil ; les pages sont dans un îlot de verre au centre. Il se retire quand on descend et revient dès qu'on remonte.
 * Son bouton de contact ne devient orange que si la page est entamée et n'en montre pas déjà un.
 */
export function Entete({ whatsapp, blog }: { whatsapp?: string; blog: boolean }) {
  const adresse = usePathname();
  const sens = useSensDefilement();
  const contactVisible = usePorteVisible();
  const plein = sens !== "haut" && !contactVisible;

  const liens = MOITIES.map((moitie, i) => (
    <nav key={i} aria-label={i === 0 ? navigation.nom : `${navigation.nom}, suite`} className="ilot-liens">
      {moitie.map(({ href, texte }) => (
        <Link key={href} href={href} aria-current={estActive(adresse, href) ? "page" : undefined}>
          {texte}
        </Link>
      ))}
    </nav>
  ));

  return (
    <header data-sens={sens} data-contact={plein} className="entete">
      <Link href="/" aria-label={navigation.accueil} className="ilot-verre ilot-accueil">
        <Logo className="h-6 w-auto lg:h-7" />
      </Link>
      <div className="ilot-verre ilot">
        <div className="ilot-cote">
          <EtreRappele emplacement="entete" whatsapp={whatsapp} className="ilot-rappel" />
          {liens[0]}
        </div>
        <BoutonCameleon />
        <div className="ilot-cote">
          {liens[1]}
          <div className="max-lg:hidden">
            <InterrupteurMode />
          </div>
          <Menu whatsapp={whatsapp} blog={blog} />
        </div>
      </div>
    </header>
  );
}
