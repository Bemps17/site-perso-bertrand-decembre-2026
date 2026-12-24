import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { offres } from "@/content/accueil";

export function Offres() {
  return (
    <section className="px-5 py-24 md:px-12 md:py-36">
      <h2 className="titre-section">{offres.titre}</h2>
      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {offres.liste.map((offre) => (
          <div key={offre.besoin} className="plaque flex flex-col p-6 md:p-10 lg:p-8">
            <Icone nom={offre.icone} className="mb-5 size-10 text-aube" />
            <h3 className="text-3xl font-semibold text-balance">{offre.besoin}</h3>
            <p className="mt-5 max-w-[34ch] text-xl">{offre.reponse}</p>
            <ul className="mt-6 mb-8 grid gap-2 text-lg text-brume">
              {offre.exemples.map((exemple) => (
                <li key={exemple} className="flex items-center gap-3">
                  <Icone nom="valide" className="size-5 text-aube" />
                  {exemple}
                </li>
              ))}
            </ul>
            <Link href={offre.page.href} className="bouton-verre mt-auto self-start">
              {offre.page.texte}
              <Icone nom="avancer" />
            </Link>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {offres.suite.map((offre) => (
          <div key={offre.besoin} className="plaque flex flex-col items-start gap-4 p-6 md:p-8">
            <h3 className="flex gap-4 text-2xl font-semibold text-balance">
              <Icone nom={offre.icone} className="size-8 text-aube" />
              {offre.besoin}
            </h3>
            <p className="max-w-[44ch] text-lg">{offre.reponse}</p>
            <Link href={offre.page.href} className="bouton-verre mt-auto">
              {offre.page.texte}
              <Icone nom="avancer" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
