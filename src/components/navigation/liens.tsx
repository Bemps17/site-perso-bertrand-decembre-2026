"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone } from "@/components/ui/icone";
import { navigation } from "@/content/site";
import { estActive } from "./active";

/** Menu de l'en-tête, à partir de 768 px. Sur téléphone, voir `Onglets`. */
export function Liens() {
  const adresse = usePathname();
  return (
    <nav aria-label={navigation.nom} className="max-md:hidden">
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
  );
}
