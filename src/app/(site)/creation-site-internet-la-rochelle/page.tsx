import Image from "next/image";
import Link from "next/link";
import { Contact } from "@/components/contact/contact";
import { DonneesStructurees } from "@/components/page/donnees-structurees";
import { PageSimple } from "@/components/page/page-simple";
import { Ecrans } from "@/components/realisations/ecrans";
import { Deroule } from "@/components/sections/deroule";
import { Offres } from "@/components/sections/offres";
import { Questions } from "@/components/sections/questions";
import { Icone } from "@/components/ui/icone";
import { laRochelle } from "@/content/la-rochelle";
import { presentation } from "@/content/realisations";
import { lireRealisations } from "@/content/realisations/lire";
import { navigation } from "@/content/site";
import { filAriane, metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ titre: laRochelle.recherche, description: laRochelle.description, chemin: laRochelle.chemin });

export default async function LaRochelle() {
  const { titre, texte, photo, rendezVous, preuve, questions, chemin, recherche } = laRochelle;
  const { toutes } = await lireRealisations();
  // Seul un projet fait dans le coin a sa place ici : retiré de l'administration, il n'est pas remplacé.
  const projet = toutes.find((r) => r.slug === preuve.slug);
  return (
    <PageSimple>
      <DonneesStructurees donnees={filAriane([{ nom: navigation.retour.texte, chemin: "/" }, { nom: recherche, chemin }])} />
      <h1 className="titre max-w-[15ch]">{titre}</h1>
      <p className="mt-6 max-w-[44ch] text-xl text-pretty md:text-2xl">{texte}</p>
      <div className="mt-8">
        <Contact emplacement="offre" />
      </div>

      <Image
        src="/media/bertrand/pont-ile-de-re.webp"
        alt={photo}
        width={2400}
        height={1350}
        sizes="100vw"
        className="fondu-photo -mx-5 mt-10 h-[50svh] w-screen max-w-none object-cover object-[80%_60%] md:-mx-12 md:h-[70svh]"
      />

      {/* Ces sections portent déjà leurs marges de bord d'écran. */}
      <div className="-mx-5 md:-mx-12">
        <Deroule titre={rendezVous.titre} etapes={rendezVous.etapes} />
      </div>

      {projet && (
        <section className="py-12 md:py-20">
          <h2 className="titre-section">{preuve.titre}</h2>
          <figure className="mx-auto mt-12 max-w-5xl">
            <Ecrans {...projet} />
            <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
              <span>
                <span className="block text-xl font-semibold">{projet.nom}</span>
                <span className="mt-1 block text-brume">{presentation(projet)}</span>
              </span>
              <Link href={`/realisations/${projet.slug}`} className="bouton-verre">
                {preuve.voir}
                <Icone nom="avancer" />
              </Link>
            </figcaption>
          </figure>
        </section>
      )}

      <div className="-mx-5 md:-mx-12">
        <Offres />
        <Questions liste={questions} emplacement="offre" pour="site" />
      </div>
    </PageSimple>
  );
}
