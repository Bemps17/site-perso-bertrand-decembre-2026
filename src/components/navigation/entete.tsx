"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { EtreRappele } from "@/components/contact/etre-rappele";
import { usePorteVisible } from "@/components/contact/porte-visible";
import { Cameleon } from "@/components/ui/cameleon";
import { navigation } from "@/content/site";
import { estActive } from "./active";
import { Menu } from "./menu";
import { useSensDefilement } from "./sens-defilement";

const MOITIES = [navigation.liens.slice(0, 2), navigation.liens.slice(2)];

/**
 * Le menu du haut : un îlot de verre au centre. Il se retire quand on descend et revient dès qu'on remonte.
 * Son bouton de contact ne devient orange que si la page est entamée et n'en montre pas déjà un.
 */
export function Entete({ whatsapp }: { whatsapp?: string }) {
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
      <div className="ilot">
        <EtreRappele emplacement="entete" whatsapp={whatsapp} className="ilot-rappel" />
        {liens[0]}
        <Link href="/" aria-label={navigation.accueil} className="ilot-marque">
          <Cameleon apparait className="h-9 w-auto text-aube lg:h-11" />
        </Link>
        {liens[1]}
        <Menu whatsapp={whatsapp} />
      </div>
    </header>
  );
}
