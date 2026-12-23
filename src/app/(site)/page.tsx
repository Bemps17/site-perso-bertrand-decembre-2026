import { Contact } from "@/components/contact/contact";
import { Bertrand } from "@/components/sections/bertrand";
import { Deroule } from "@/components/sections/deroule";
import { Offres } from "@/components/sections/offres";
import { Questions } from "@/components/sections/questions";
import { Travaux } from "@/components/sections/travaux";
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
      <main className="overflow-x-clip">
        <section className="flex min-h-svh flex-col px-5 pt-24 pb-6 md:px-12 md:pt-32">
          <div>
            <div className="voile max-w-fit">
              <h1>
                <span className="block text-xl font-semibold md:text-2xl">{premierEcran.accueil} </span>
                <span className="titre mt-1 block max-w-[9ch]">{premierEcran.nom}</span>
                <span className="mt-4 block max-w-[26ch] text-2xl font-semibold text-balance text-aube md:text-4xl">
                  {" "}
                  {premierEcran.metier}
                </span>
              </h1>
              <p className="mt-6 max-w-[44ch] md:mt-8 text-xl text-pretty md:text-2xl">
                <strong className="block">{premierEcran.accroche}</strong> {premierEcran.suite}
              </p>
            </div>
            <div className="mt-8">
              <Contact emplacement="hero" />
            </div>
          </div>
        </section>
        <Travaux />
        <Offres />
        <Deroule />
        <Bertrand />
        <Questions liste={questions.liste} emplacement="faq" />
        <section className="flex min-h-svh flex-col px-5 pt-[18svh] pb-6 md:px-12">
          <h2 className="titre max-w-[11ch]">{fin.titre}</h2>
          <p className="mt-6 text-xl md:text-2xl">{fin.texte}</p>
          <div className="mt-8">
            <Contact emplacement="fin_page" />
          </div>
        </section>
      </main>
    </>
  );
}
