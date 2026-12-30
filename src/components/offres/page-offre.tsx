import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { Contact } from "@/components/contact/contact";
import { PageSimple } from "@/components/page/page-simple";
import { Cadre } from "@/components/realisations/cadre";
import { Ecrans } from "@/components/realisations/ecrans";
import { Deplacement } from "@/components/sections/deplacement";
import { Deroule } from "@/components/sections/deroule";
import { Questions } from "@/components/sections/questions";
import { generateur } from "@/content/generateur";
import { textesOffres, type Offre } from "@/content/offres";
import type { Realisation } from "@/content/realisations";
import { lireRealisations } from "@/content/realisations/lire";

const TYPE: Partial<Record<Offre["pour"], Realisation["type"]>> = { site: "site", appli: "outil", identite: "identite" };

/** Une offre : la promesse et sa preuve, les situations de départ, le déroulé, les prix. */
export async function PageOffre({ offre }: { offre: Offre }) {
  const { toutes: realisations } = await lireRealisations();
  // Une réalisation peut être retirée dans l'administration : une autre du même genre prend sa place.
  const preuve = offre.preuve && (realisations.find((r) => r.slug === offre.preuve) ?? realisations.find((r) => r.type === TYPE[offre.pour]) ?? realisations[0]!);
  const exemple = (slug?: string) => realisations.find((r) => r.slug === slug)?.nom;
  const exemples = (offre.exemples?.projets ?? []).flatMap((slug) => realisations.find((r) => r.slug === slug) ?? []);
  return (
    <PageSimple>
      <h1 className="titre max-w-[14ch]">{offre.titre}</h1>
      <p className="mt-6 max-w-[44ch] text-xl text-pretty md:text-2xl">{offre.texte}</p>
      <div className="mt-8">
        <Contact emplacement="offre" />
      </div>
      <Deplacement className="mt-5" />
      {preuve && (
      <figure className="mx-auto mt-20 grid max-w-5xl md:mt-28 md:grid-cols-[1fr_auto] md:gap-x-8">
        <figcaption className="text-2xl font-semibold md:row-start-2 md:mt-8 md:text-xl">{preuve.nom}</figcaption>
        <div className="mt-5 md:col-span-full md:row-start-1 md:mt-0">
          <Ecrans {...preuve} priorite />
        </div>
        <Cadre projet={preuve} className="mt-8 md:mt-2" />
        <Link href={`/realisations/${preuve.slug}`} className="bouton-verre mt-6 justify-self-start md:col-start-2 md:row-span-2 md:row-start-2 md:mt-8 md:self-center">
          {textesOffres.voir}
          <Icone nom="avancer" />
        </Link>
      </figure>
      )}

      <section className="py-24 md:py-36">
        <h2 className="titre-section">{offre.besoins.titre}</h2>
        <ul className="plaque mt-10 divide-y divide-white/15 px-5 md:px-10">
          {offre.besoins.liste.map((b) => (
            <li key={b.avant} className="grid gap-x-16 gap-y-3 py-8 md:grid-cols-[2fr_3fr] md:py-10">
              <h3 className="flex gap-4 text-2xl font-semibold text-balance md:text-3xl">
                <Icone nom={b.icone} className="mt-0.5 size-7 text-aube md:mt-1" />
                {b.avant}
              </h3>
              <div>
                <p className="max-w-[46ch] text-xl text-pretty">{b.apres}</p>
                {exemple(b.preuve) && (
                  <Link
                    href={`/realisations/${b.preuve}`}
                    className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-aube underline-offset-4"
                  >
                    {textesOffres.voirExemple}
                    <span className="sr-only"> : {exemple(b.preuve)}</span>
                    <Icone nom="avancer" className="size-4.5" />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {offre.pour === "site" && (
        <section className="pb-12 md:pb-16">
          <h2 className="titre-section">{generateur.lien.titre}</h2>
          <p className="mt-4 text-xl">{generateur.lien.texte}</p>
          <Link href="/essayer" className="bouton-verre mt-6">
            {generateur.lien.bouton}
            <Icone nom="avancer" />
          </Link>
        </section>
      )}

      {offre.exemples && exemples.length > 0 && (
        <section className="pb-12 md:pb-16">
          <h2 className="titre-section">{offre.exemples.titre}</h2>
          <p className="mt-4 text-xl">{offre.exemples.texte}</p>
          <ul className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-3">
            {exemples.map((r) => (
              <li key={r.slug} className="flex flex-col">
                <Ecrans {...r} vers={r.slug} />
                <h3 className="mt-6 text-2xl font-bold">{r.nom}</h3>
                <p className="mt-2 text-lg text-pretty">{r.resume}</p>
                <Cadre projet={r} className="mt-3" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Ces sections portent déjà leurs marges de bord d'écran. */}
      <div className="-mx-5 md:-mx-12">
        <Deroule etapes={offre.etapes} suite={offre.suite} />
        <Questions liste={offre.questions} emplacement="offre" pour={offre.pour} />
      </div>
    </PageSimple>
  );
}
