import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { LienVille } from "@/components/ui/lien-ville";
import { Signature } from "@/components/ui/logo";
import { Repas } from "@/components/ui/repas";
import { pied, site } from "@/content/site";
import { Remonter } from "./remonter";

/** Les pages que l'on cherche en bas : le menu du haut n'en montre que l'essentiel. */
export function Pied() {
  return (
    <footer className="relative border-t border-white/15 bg-nuit/90 px-5 py-6 md:px-12 md:py-10">
      <div className="flex flex-wrap gap-3">
        <Repas>
          <Signature className="h-32 w-auto md:h-36" />
        </Repas>
        <div className="flex flex-1 flex-col items-start justify-between gap-3">
          <div className="self-end">
            <Remonter />
          </div>
          <p className="text-brume">
            {site.nom}
            <br />
            <Icone nom="lieu" className="mr-1.5 inline size-4.5 align-[-0.2em] text-aube" />
            {pied.lieu} <LienVille />
          </p>
        </div>
      </div>
      <nav aria-label={pied.nom} className="mt-3">
        <ul className="flex flex-wrap gap-x-3 md:gap-x-6">
          {pied.liens.map(({ href, texte }) => (
            <li key={href}>
              <Link href={href} prefetch={href === "/espace" ? false : undefined} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                {texte}
              </Link>
            </li>
          ))}
          <li>
            {/* Un lien simple : l'administration est une autre application, avec sa propre mise en page. */}
            <a
              href={pied.administration.href}
              target="_blank"
              rel="nofollow noopener"
              aria-label={pied.administration.texte}
              title={pied.administration.texte}
              className="inline-flex size-11 items-center justify-center rounded-xl text-brume hover:text-lune"
            >
              <Icone nom="cadenas" className="size-4.5" />
            </a>
          </li>
        </ul>
      </nav>
    </footer>
  );
}
