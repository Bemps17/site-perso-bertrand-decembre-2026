import { Barre } from "@/components/contact/barre";
import { Contact } from "@/components/contact/contact";
import { Bertrand } from "@/components/sections/bertrand";
import { Deroule } from "@/components/sections/deroule";
import { Offres } from "@/components/sections/offres";
import { Questions } from "@/components/sections/questions";
import { Travaux } from "@/components/sections/travaux";
import { Logo } from "@/components/ui/logo";
import { fin, premierEcran } from "@/content/accueil";
import { Scene } from "@/scene/scene";

export default function Accueil() {
  return (
    <>
      <Scene />
      <main className="overflow-x-clip">
        <section className="flex min-h-svh flex-col px-5 py-6 md:px-12 md:py-10">
          <Logo className="h-8 w-auto self-start md:h-10" />
          <div className="mt-[8svh]">
            <h1 className="titre max-w-[13ch]">{premierEcran.titre}</h1>
            <p className="mt-6 max-w-[44ch] text-xl text-pretty md:text-2xl">{premierEcran.texte}</p>
            <div className="mt-8">
              <Contact emplacement="hero" />
            </div>
          </div>
        </section>
        <Travaux />
        <Offres />
        <Deroule />
        <Bertrand />
        <Questions />
        <section className="flex min-h-svh flex-col px-5 pt-[18svh] pb-6 md:px-12">
          <h2 className="titre max-w-[11ch]">{fin.titre}</h2>
          <p className="mt-6 text-xl md:text-2xl">{fin.texte}</p>
          <div className="mt-8">
            <Contact emplacement="fin_page" />
          </div>
        </section>
      </main>
      <Barre>
        <Contact emplacement="barre_mobile" className="grid auto-cols-fr grid-flow-col gap-2" />
      </Barre>
    </>
  );
}
