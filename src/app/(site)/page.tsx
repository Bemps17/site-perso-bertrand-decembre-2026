import { Contact } from "@/components/contact/contact";
import { BarreContact } from "@/components/page/barre-contact";
import { Entete } from "@/components/page/entete";
import { Bertrand } from "@/components/sections/bertrand";
import { Deroule } from "@/components/sections/deroule";
import { Offres } from "@/components/sections/offres";
import { Questions } from "@/components/sections/questions";
import { Travaux } from "@/components/sections/travaux";
import { lireTextes } from "@/content/accueil/lire";
import { Scene } from "@/scene/scene";

export default async function Accueil() {
  const { fin, premierEcran, questions } = await lireTextes();
  return (
    <>
      <Scene />
      <main className="overflow-x-clip">
        <section className="flex min-h-svh flex-col px-5 py-6 md:px-12 md:py-10">
          <Entete />
          <div className="mt-[8svh]">
            <div className="voile max-w-fit">
              <h1 className="titre max-w-[13ch]">{premierEcran.titre}</h1>
              <p className="mt-6 max-w-[44ch] text-xl text-pretty md:text-2xl">{premierEcran.texte}</p>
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
      <BarreContact />
    </>
  );
}
