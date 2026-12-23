import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { offres } from "@/content/accueil";

export function Offres() {
  return (
    <section className="px-5 py-24 md:px-12 md:py-36">
      <h2 className="titre-section">{offres.titre}</h2>
      <div className="mt-14 grid gap-16 md:grid-cols-2 md:gap-0 md:divide-x md:divide-white/15">
        {offres.liste.map((offre) => (
          <div key={offre.besoin} className="md:px-12 md:first:pl-0 md:last:pr-0">
            <Icone nom={offre.icone} className="mb-5 size-10 text-aube" />
            <h3 className="text-3xl font-semibold text-balance md:text-4xl">{offre.besoin}</h3>
            <p className="mt-5 max-w-[34ch] text-xl">{offre.reponse}</p>
            <ul className="mt-6 grid gap-2 text-lg text-brume">
              {offre.exemples.map((exemple) => (
                <li key={exemple} className="flex items-center gap-3">
                  <Icone nom="valide" className="size-5 text-aube" />
                  {exemple}
                </li>
              ))}
            </ul>
            <Link href={offre.page.href} className="bouton-verre mt-8">
              {offre.page.texte}
              <Icone nom="avancer" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
