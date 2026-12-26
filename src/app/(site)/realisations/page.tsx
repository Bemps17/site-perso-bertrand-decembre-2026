import Link from "next/link";
import { Cachette } from "@/components/ui/cachette";
import { Icone } from "@/components/ui/icone";
import { PageSimple } from "@/components/page/page-simple";
import { Cadre } from "@/components/realisations/cadre";
import { Ecrans } from "@/components/realisations/ecrans";
import { grouper, pageRealisations as textes, type Realisation } from "@/content/realisations";
import { lireRealisations } from "@/content/realisations/lire";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ ...textes, chemin: "/realisations" });

export default async function Realisations() {
  const groupes = grouper((await lireRealisations()).toutes);
  return (
    <PageSimple>
      <h1 className="titre">{textes.titre}</h1>
      <p className="mt-6 max-w-[44ch] text-xl text-pretty md:text-2xl">{textes.texte}</p>
      <nav aria-label={textes.groupes} className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(10.25rem,1fr))] gap-2 sm:flex sm:flex-wrap">
        {groupes.map((g) => (
          <a key={g.cle} href={`#${g.cle}`} className="bouton-verre max-sm:justify-start! max-sm:gap-2! max-sm:px-3! max-sm:text-sm!">
            <Icone nom={g.icone} />
            {g.titre}
          </a>
        ))}
      </nav>
      <Cachette className="right-[6%] top-1 h-20 -scale-x-100 md:top-2 md:h-32" />
      {groupes.map((g, rang) => (
        <section key={g.cle} id={g.cle} aria-labelledby={`titre-${g.cle}`} className="mt-24 scroll-mt-24 md:mt-36">
          <h2 id={`titre-${g.cle}`} className="titre-section">
            {g.titre}
          </h2>
          {g.cle === "essais" ? (
            <ul className="mt-12 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {g.projets.map((r) => (
                <li key={r.slug}>
                  <h3 className="mb-5 text-2xl font-bold text-balance">{r.nom}</h3>
                  <Ecrans {...r} vers={r.slug} />
                  <Textes projet={r} className="mt-6 text-lg" />
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-12 grid gap-24 md:mt-16 md:gap-32">
              {g.projets.map((r, i) => (
                <li key={r.slug} className="group grid md:grid-cols-[3fr_2fr] md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-16 md:even:grid-cols-[2fr_3fr]">
                  <h3 className="text-3xl font-bold text-balance md:col-start-2 md:row-start-2 md:text-4xl md:group-even:col-start-1">{r.nom}</h3>
                  <div className="mt-6 md:col-start-1 md:row-span-full md:mt-0 md:self-center md:group-even:col-start-2">
                    <Ecrans {...r} vers={r.slug} priorite={rang === 0 && i === 0} />
                  </div>
                  <Textes projet={r} className="mt-8 text-xl md:col-start-2 md:row-start-3 md:mt-3 md:group-even:col-start-1" />
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </PageSimple>
  );
}

/** Ce qui suit l'image. Le titre, lui, passe avant : sans lui, on ne sait pas ce qu'on regarde. */
function Textes({ projet, className }: { projet: Realisation; className: string }) {
  return (
    <div className={className}>
      <p className="text-pretty">{projet.resume}</p>
      <Cadre projet={projet} className="mt-3 text-base" />
      <Link href={`/realisations/${projet.slug}`} className="bouton-verre mt-6">
        {textes.detail}
        <span className="sr-only"> : {projet.nom}</span>
        <Icone nom="avancer" />
      </Link>
    </div>
  );
}
