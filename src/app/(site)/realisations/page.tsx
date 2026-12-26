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
                  <Ecrans {...r} vers={r.slug} />
                  <Textes projet={r} petit />
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-12 grid gap-24 md:mt-16 md:gap-32">
              {g.projets.map((r, i) => (
                <li key={r.slug} className="group grid items-center gap-8 md:grid-cols-[3fr_2fr] md:gap-16 md:even:grid-cols-[2fr_3fr]">
                  <div className="md:group-even:order-last">
                    <Ecrans {...r} vers={r.slug} priorite={rang === 0 && i === 0} />
                  </div>
                  <Textes projet={r} />
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </PageSimple>
  );
}

function Textes({ projet, petit }: { projet: Realisation; petit?: boolean }) {
  return (
    <div className={petit ? "mt-6" : undefined}>
      <h3 className={`font-bold text-balance ${petit ? "text-2xl" : "text-3xl md:text-4xl"}`}>{projet.nom}</h3>
      <p className={`mt-3 text-pretty ${petit ? "text-lg" : "text-xl"}`}>{projet.resume}</p>
      <Cadre projet={projet} className="mt-3" />
      <Link href={`/realisations/${projet.slug}`} className="bouton-verre mt-6">
        {textes.detail}
        <span className="sr-only"> : {projet.nom}</span>
        <Icone nom="avancer" />
      </Link>
    </div>
  );
}
