import Link from "next/link";
import { Cachette } from "@/components/ui/cachette";
import { Icone } from "@/components/ui/icone";
import { PageSimple } from "@/components/page/page-simple";
import { Ecrans } from "@/components/realisations/ecrans";
import { pageRealisations as textes, presentation } from "@/content/realisations";
import { lireRealisations } from "@/content/realisations/lire";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ ...textes, chemin: "/realisations" });

export default async function Realisations() {
  const { vedettes, autres } = await lireRealisations();
  return (
    <PageSimple>
      <h1 className="titre">{textes.titre}</h1>
      <p className="mt-6 max-w-[44ch] text-xl text-pretty md:text-2xl">{textes.texte}</p>
      <ul className="mt-20 grid gap-24 md:mt-28 md:gap-36">
        {vedettes.map((r, i) => (
          <li key={r.slug} className="group grid items-center gap-8 md:grid-cols-[3fr_2fr] md:gap-16 md:even:grid-cols-[2fr_3fr]">
            <div className="md:group-even:order-last">
              <Ecrans {...r} vers={r.slug} priorite={i === 0} />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-balance md:text-4xl">{r.nom}</h2>
              <p className="mt-3 text-xl text-pretty">{r.resume}</p>
              <p className="mt-2 text-brume">{presentation(r)}</p>
              <Link href={`/realisations/${r.slug}`} className="bouton-verre mt-6">
                {textes.detail}
                <span className="sr-only"> : {r.nom}</span>
                <Icone nom="avancer" />
              </Link>
            </div>
          </li>
        ))}
      </ul>
      <Cachette className="right-[6%] top-2 h-24 -scale-x-100 md:top-8 md:h-36" />
      {autres.length > 0 && <section className="mt-28 md:mt-44">
        <h2 className="titre-section">{textes.aussi}</h2>
        <ul className="mt-12 grid gap-x-12 gap-y-16 md:mt-16 md:grid-cols-2 md:gap-y-24">
          {autres.map((r) => (
            <li key={r.slug}>
              <Ecrans {...r} vers={r.slug} />
              <h3 className="mt-6 text-2xl font-bold md:text-3xl">{r.nom}</h3>
              <p className="mt-2 text-lg text-pretty">{r.resume}</p>
              <p className="mt-1 text-brume">{presentation(r)}</p>
              <Link href={`/realisations/${r.slug}`} className="bouton-verre mt-5">
                {textes.detail}
                <span className="sr-only"> : {r.nom}</span>
                <Icone nom="avancer" />
              </Link>
            </li>
          ))}
        </ul>
      </section>}
    </PageSimple>
  );
}
