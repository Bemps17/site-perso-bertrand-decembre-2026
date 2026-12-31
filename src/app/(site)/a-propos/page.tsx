import Image from "next/image";
import { Contact } from "@/components/contact/contact";
import { PageSimple } from "@/components/page/page-simple";
import { Deplacement } from "@/components/sections/deplacement";
import { Cachette } from "@/components/ui/cachette";
import { Icone } from "@/components/ui/icone";
import { Portrait } from "@/components/ui/portrait";
import { aPropos } from "@/content/a-propos";
import { lireAPropos } from "@/content/a-propos/lire";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ titre: aPropos.recherche, description: aPropos.description, chemin: "/a-propos" });

export default async function APropos() {
  const { avantages } = aPropos;
  const { intro, suite, parcours, outils } = await lireAPropos();
  return (
    <PageSimple>
      <div className="grid items-center gap-12 md:grid-cols-[3fr_2fr] md:gap-16">
        <div>
          <h1 className="titre">{aPropos.titre}</h1>
          <p className="mt-6 max-w-[34ch] text-2xl font-semibold text-pretty md:text-3xl">{intro}</p>
          <p className="mt-5 max-w-[44ch] text-xl text-pretty">{suite}</p>
          <Deplacement className="mt-5" />
          <div className="mt-8">
            <Contact emplacement="a_propos" />
          </div>
        </div>
        <Portrait priority sizes="(min-width: 768px) 36vw, 90vw" className="w-full max-w-md" />
      </div>

      <section className="py-24 md:py-36">
        <h2 className="titre-section">{avantages.titre}</h2>
        <ul className="plaque mt-12 grid gap-12 p-6 md:p-10 md:grid-cols-2 md:gap-x-16">
          {avantages.liste.map((a) => (
            <li key={a.titre}>
              <Icone nom={a.icone} className="size-8 text-aube" />
              <h3 className="mt-4 text-2xl font-semibold text-balance">{a.titre}</h3>
              <p className="mt-3 max-w-[36ch] text-lg text-pretty">{a.texte}</p>
            </li>
          ))}
        </ul>
      </section>

      <Image
        src="/media/bertrand/pont-ile-de-re.webp"
        alt={aPropos.photo}
        width={2400}
        height={1350}
        sizes="100vw"
        className="fondu-photo -mx-5 h-[60svh] w-screen max-w-none object-cover object-[80%_60%] md:-mx-12 md:h-[80svh]"
      />

      <section className="py-24 md:py-36">
        <h2 className="titre-section">{parcours.titre}</h2>
        <div className="plaque mt-12 p-6 md:mt-16 md:p-10">
        <ol className="border-l-2 border-aube/70">
          {parcours.etapes.map((e) => (
            <li key={`${e.dates} ${e.titre}`} className="relative grid gap-x-12 gap-y-1 pb-10 pl-7 last:pb-0 md:grid-cols-[11rem_1fr] md:pb-14 md:pl-10">
              <span aria-hidden="true" className="absolute top-2 -left-[0.45rem] size-3 rounded-full bg-aube" />
              <p className="text-lg text-brume">{e.dates}</p>
              <div className="min-w-0 wrap-break-word">
                <h3 className="text-2xl font-semibold text-balance">{e.titre}</h3>
                <p className="mt-1 max-w-[50ch] text-lg text-pretty">{e.texte}</p>
              </div>
            </li>
          ))}
        </ol>
        </div>
      </section>

      {/* Posé sur le bord du panneau. */}
      <Cachette className="right-[8%] bottom-0 h-24 translate-y-[9%] md:h-32" />
      <section className="plaque grid gap-6 p-6 md:p-10 md:grid-cols-[2fr_3fr] md:gap-16">
        <h2 className="titre-section">{outils.titre}</h2>
        <p className="max-w-[46ch] text-xl text-pretty md:text-2xl">{outils.texte}</p>
      </section>
    </PageSimple>
  );
}
