"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { EtreRappele } from "@/components/contact/etre-rappele";
import { usePorteVisible } from "@/components/contact/porte-visible";
import { Logo } from "@/components/ui/logo";
import { Icone } from "@/components/ui/icone";
import { navigation, site } from "@/content/site";
import { estActive } from "./active";
import { Menu } from "./menu";
import { useSensDefilement } from "./sens-defilement";

/**
 * Le menu du haut. Il se retire quand on descend et revient dès qu'on remonte.
 * Son bouton de contact n'apparaît que si la page n'en montre pas déjà un.
 */
export function Entete({ whatsapp }: { whatsapp?: string }) {
  const adresse = usePathname();
  const sens = useSensDefilement();
  const contactVisible = usePorteVisible();

  return (
    <header data-sens={sens} data-contact={!contactVisible} className="entete">
      <Link href="/" aria-label={navigation.accueil} className="-m-2 flex min-h-11 items-center gap-3 p-2">
        <Logo className="h-8 w-auto md:h-9" />
        <span className="text-lg font-bold max-md:hidden">{site.nom}</span>
      </Link>
      <div className="ml-auto flex items-center gap-1 md:gap-2">
        <nav aria-label={navigation.nom} className="max-lg:hidden">
          <ul className="flex gap-1">
            {navigation.liens.map(({ href, texte, icone }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={estActive(adresse, href) ? "page" : undefined}
                  className="coins-bouton inline-flex min-h-11 items-center gap-2 px-4 font-semibold hover:bg-white/10 aria-[current]:bg-white/10"
                >
                  <Icone nom={icone} className="size-4.5 text-aube" />
                  {texte}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <EtreRappele emplacement="entete" whatsapp={whatsapp} className={contactVisible ? "hidden" : "bouton-plein whitespace-nowrap max-md:min-h-11 max-md:px-4 max-[23.5rem]:px-2.5 max-[23.5rem]:[&_svg]:hidden"} />
        <Menu whatsapp={whatsapp} />
      </div>
    </header>
  );
}
