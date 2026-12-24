import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { Contact } from "@/components/contact/contact";
import { PageSimple } from "@/components/page/page-simple";
import { Ecrans } from "@/components/realisations/ecrans";
import { Deplacement } from "@/components/sections/deplacement";
import { Deroule } from "@/components/sections/deroule";
import { Questions } from "@/components/sections/questions";
import { textesOffres, type Offre } from "@/content/offres";
import { presentation, type Realisation } from "@/content/realisations";
import { lireRealisations } from "@/content/realisations/lire";

const TYPE: Partial<Record<Offre["pour"], Realisation["type"]>> = { site: "site", appli: "outil", identite: "identite" };

/** Une offre : la promesse et sa preuve, les situations de départ, le déroulé, les prix. */
export async function PageOffre({ offre }: { offre: Offre }) {
  const { toutes: realisations } = await lireRealisations();
  // Une réalisation peut être retirée dans l'administration : une autre du même genre prend sa place.
  const preuve = offre.preuve && (realisations.find((r) => r.slug === offre.preuve) ?? realisations.find((r) => r.type === TYPE[offre.pour]) ?? realisations[0]!);
  const exemple = (slug?: string) => realisations.find((r) => r.slug === slug)?.nom;
  return (
    <PageSimple>
      <h1 className="titre max-w-[14ch]">{offre.titre}</h1>
      <p className="mt-6 max-w-[44ch] text-xl text-pretty md:text-2xl">{offre.texte}</p>
      <div className="mt-8">
        <Contact emplacement="offre" />
      </div>
      <Deplacement className="mt-5" />
      {preuve && (
      <figure className="mx-auto mt-20 max-w-5xl md:mt-28">
        <Ecrans {...preuve} priorite />
        <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <span>
            <span className="block text-xl font-semibold">{preuve.nom}</span>
            <span className="mt-1 block text-brume">{presentation(preuve)}</span>
          </span>
          <Link href={`/realisations/${preuve.slug}`} className="bouton-verre">
            {textesOffres.voir}
            <Icone nom="avancer" />
          </Link>
        </figcaption>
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

      {/* Ces sections portent déjà leurs marges de bord d'écran. */}
      <div className="-mx-5 md:-mx-12">
        <Deroule etapes={offre.etapes} />
        <Questions liste={offre.questions} emplacement="offre" pour={offre.pour} />
      </div>
    </PageSimple>
  );
}
