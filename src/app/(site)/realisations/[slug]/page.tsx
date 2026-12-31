import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icone } from "@/components/ui/icone";
import { PageSimple } from "@/components/page/page-simple";
import { Cadre } from "@/components/realisations/cadre";
import { Ecrans } from "@/components/realisations/ecrans";
import { Galerie } from "@/components/realisations/galerie";
import { LienDemo } from "@/components/realisations/lien-demo";
import { Visionneuse } from "@/components/realisations/visionneuse";
import { VueRealisation } from "@/components/realisations/vue-realisation";
import { pageRealisations as textes } from "@/content/realisations";
import { lireRealisations } from "@/content/realisations/lire";
import { DonneesStructurees } from "@/components/page/donnees-structurees";
import { filAriane, metadonnees } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

// Une fiche ajoutée dans l'administration a sa page tout de suite, sans nouvelle mise en ligne.
export async function generateStaticParams() {
  return (await lireRealisations()).toutes.map(({ slug }) => ({ slug }));
}

async function trouver(params: Props["params"]) {
  const { slug } = await params;
  const { toutes: realisations } = await lireRealisations();
  const rang = realisations.findIndex((r) => r.slug === slug);
  const fiche = realisations[rang];
  if (!fiche) notFound();
  return { fiche, suivante: realisations[(rang + 1) % realisations.length]! };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { fiche } = await trouver(params);
  // « Budget » seul ne dit rien dans une page de résultats.
  const [format] = fiche.formats;
  const titre = fiche.type === "site" || !format ? fiche.nom : `${fiche.nom}, ${format.charAt(0).toLowerCase()}${format.slice(1)}`;
  return metadonnees({ titre, description: `${fiche.resume} ${fiche.reponse}`, chemin: `/realisations/${fiche.slug}` });
}

export default async function FicheRealisation({ params }: Props) {
  const { fiche, suivante } = await trouver(params);
  const identite = fiche.type === "identite";
  return (
    <PageSimple>
      <DonneesStructurees
        donnees={filAriane([
          { nom: textes.titre, chemin: "/realisations" },
          { nom: fiche.nom, chemin: `/realisations/${fiche.slug}` },
        ])}
      />
      <VueRealisation slug={fiche.slug} />
      <Visionneuse images={[...fiche.captures, ...fiche.galerie]}>
        <article>
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
            <div>
              <h1 className="titre-section md:text-7xl">{fiche.nom}</h1>
              <p className="mt-5 max-w-[34ch] text-xl text-pretty md:text-2xl">{fiche.resume}</p>
              <Cadre projet={fiche} className="mt-4" />
            </div>
            {fiche.lien && <LienDemo href={fiche.lien} slug={fiche.slug} nom={fiche.nom} />}
          </div>
          <div className="mx-auto mt-14 max-w-6xl md:mt-20">
            <Ecrans {...fiche} priorite />
          </div>
          <dl className="plaque mt-20 grid gap-10 p-6 md:mt-28 md:p-10 md:grid-cols-3 md:gap-10">
            {(["pourQui", "probleme", "reponse"] as const).map((cle) => (
              <div key={cle}>
                <dt className="text-2xl font-semibold">{cle === "reponse" && identite ? textes.reponseIdentite : textes[cle]}</dt>
                <dd className="mt-3 max-w-[36ch] text-lg text-pretty">{fiche[cle]}</dd>
              </div>
            ))}
          </dl>
          <Galerie titre={identite ? textes.galerieIdentite : textes.galerie} galerie={fiche.galerie} depart={fiche.captures.length} video={fiche.video} />
        </article>
      </Visionneuse>
      <nav aria-label={textes.toutes} className="mt-24 flex flex-wrap items-center justify-between gap-6 border-t border-white/15 pt-8">
        <Link href={`/realisations/${suivante.slug}`} className="group text-brume">
          {textes.suivante}
          <span className="mt-1 block text-2xl font-bold text-lune group-hover:text-halo md:text-3xl">
            {suivante.nom} <Icone nom="avancer" className="inline size-6 text-aube" />
          </span>
        </Link>
        <Link href="/realisations" className="bouton-verre">
          <Icone nom="realisations" />
          {textes.toutes}
        </Link>
      </nav>
    </PageSimple>
  );
}
