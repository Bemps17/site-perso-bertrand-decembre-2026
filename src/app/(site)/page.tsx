import { Contact } from "@/components/contact/contact";
import { Bertrand } from "@/components/sections/bertrand";
import { Confiance } from "@/components/sections/confiance";
import { Deroule } from "@/components/sections/deroule";
import { Offres } from "@/components/sections/offres";
import { Questions } from "@/components/sections/questions";
import { Travaux } from "@/components/sections/travaux";
import { dessins } from "@/components/sections/dessins";
import { Vitrine } from "@/components/sections/vitrine";
import { Cachette } from "@/components/ui/cachette";
import { Icone } from "@/components/ui/icone";
import { arrivee } from "@/content/accueil";
import { lireTextes } from "@/content/accueil/lire";
import { DonneesStructurees } from "@/components/page/donnees-structurees";
import { site } from "@/content/site";
import { donneesSite, metadonnees } from "@/lib/seo";
import { Scene } from "@/scene/scene";

export const metadata = metadonnees({ titre: site.titre, description: site.description, chemin: "/" });

export default async function Accueil() {
  const { fin, premierEcran, questions } = await lireTextes();
  return (
    <>
      <DonneesStructurees donnees={donneesSite} />
      <Scene />
      <main id="contenu" tabIndex={-1} className="overflow-x-clip outline-none">
        <section className="arrivee">
          <div className="max-w-fit" data-textes>
            <h1>
              <span className="arrivee-nom">{premierEcran.nom} </span>
              <span className="arrivee-metier">{premierEcran.metier}</span>
            </h1>
            <p>{premierEcran.suite}</p>
          </div>
          <Vitrine dessins={dessins} />
          <a href="#travaux" aria-label={arrivee.descendre} className="arrivee-fleche">
            <Icone nom="descendre" className="size-7" />
          </a>
        </section>
        <Travaux />
        <Confiance />
        <Offres />
        <Cachette className="-top-18 right-[10%] h-36 md:-top-24 md:right-[14%] md:h-48" />
        <Deroule />
        <Bertrand />
        <Questions liste={questions.liste} emplacement="faq" />
        <section className="flex min-h-svh flex-col px-5 pt-[22svh] md:px-12 md:pt-[18svh]">
          <h2 className="titre max-w-[11ch]">{fin.titre}</h2>
          <p className="mt-6 text-xl md:text-2xl">{fin.texte}</p>
          <div className="mt-8">
            <Contact emplacement="fin_page" />
          </div>
          {/* La place du soleil couchant : rien d'autre n'y va. */}
          <div className="min-h-60 flex-1" data-coucher />
        </section>
      </main>
    </>
  );
}
