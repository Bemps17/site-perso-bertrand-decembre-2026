import type { Metadata } from "next";
import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { PageSimple } from "@/components/page/page-simple";
import { Ecrans } from "@/components/realisations/ecrans";
import { pageRealisations as textes, presentation } from "@/content/realisations";
import { lireRealisations } from "@/content/realisations/lire";

export const metadata: Metadata = { title: textes.titre, description: textes.description };

export default async function Realisations() {
  const realisations = await lireRealisations();
  return (
    <PageSimple>
      <h1 className="titre">{textes.titre}</h1>
      <p className="mt-6 max-w-[44ch] text-xl text-pretty md:text-2xl">{textes.texte}</p>
      <ul className="mt-20 grid gap-24 md:mt-28 md:gap-36">
        {realisations.map((r, i) => (
          <li key={r.slug} className="group grid items-center gap-8 md:grid-cols-[3fr_2fr] md:gap-16 md:even:grid-cols-[2fr_3fr]">
            <div className="md:group-even:order-last">
              <Ecrans {...r} priorite={i === 0} />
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
    </PageSimple>
  );
}
