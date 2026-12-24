import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { Signature } from "@/components/ui/logo";
import { Repas } from "@/components/ui/repas";
import { pied, site } from "@/content/site";
import { Remonter } from "./remonter";

/** Les pages que l'on cherche en bas : le menu du haut n'en montre que l'essentiel. */
export function Pied() {
  return (
    <footer className="relative border-t border-white/15 bg-nuit/90 px-5 py-6 md:px-12 md:py-10">
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
        <div className="flex items-end gap-4">
          <Repas>
            <Signature className="h-32 w-auto md:h-36" />
          </Repas>
          <p className="text-brume">{site.nom}, La&nbsp;Rochelle</p>
        </div>
        <nav aria-label={pied.nom}>
          <ul className="flex flex-wrap gap-x-3 md:gap-x-6">
            {pied.liens.map(({ href, texte }) => (
              <li key={href}>
                <Link href={href} prefetch={href === "/espace" ? false : undefined} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                  {texte}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mt-4 flex items-center justify-between">
        {/* Un lien simple : l'administration est une autre application, avec sa propre mise en page. */}
        <a
          href={pied.administration.href}
          rel="nofollow"
          aria-label={pied.administration.texte}
          title={pied.administration.texte}
          className="-ml-3 inline-flex size-11 items-center justify-center rounded-xl text-brume hover:text-lune"
        >
          <Icone nom="cadenas" className="size-4.5" />
        </a>
        <Remonter />
      </div>
    </footer>
  );
}
