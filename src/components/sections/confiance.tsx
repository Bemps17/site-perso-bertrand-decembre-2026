import Image from "next/image";
import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { CONFIANCE } from "@/content/avis";
import { lireConfiance } from "@/lib/avis/lire";
import { EN_AVANT_MAX } from "@/lib/avis/regles";
import { UnAvis } from "./avis";

/** Rien ne s'affiche tant qu'aucun client n'a donné d'avis ni d'accord pour son logo. */
export async function Confiance() {
  const { avis, logos } = await lireConfiance();
  if (avis.length === 0 && logos.length === 0) return null;
  const montres = avis.filter((a) => a.enAvant).slice(0, EN_AVANT_MAX);
  return (
    <section className="px-5 py-24 md:px-12 md:py-36" aria-labelledby="confiance">
      <div className="max-w-7xl">
        <h2 id="confiance" className="titre-section">{CONFIANCE.titre}</h2>
        {logos.length > 0 && (
          <ul aria-label={CONFIANCE.logos} className="mt-12 flex flex-wrap gap-4 md:gap-6">
            {logos.map((l) => (
              <li key={l.url} className={`grid h-24 w-[calc(50%-0.5rem)] place-items-center coins-bouton p-4 sm:w-52 md:h-28 ${l.fond === "clair" ? "bg-white" : "bg-black"}`}>
                <Image src={l.url} alt={l.nom} width={l.largeur} height={l.hauteur} sizes="13rem" className="max-h-16 w-auto max-w-full object-contain md:max-h-20" />
              </li>
            ))}
          </ul>
        )}
        {montres.length > 0 && (
          <ul className={`mt-10 grid gap-6 ${montres.length === 1 ? "max-w-3xl" : montres.length === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
            {montres.map((a) => (
              <li key={a.client} className="grid">
                <UnAvis avis={a} />
              </li>
            ))}
          </ul>
        )}
        {avis.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
            <p className="text-lg">{montres.length > 0 && CONFIANCE.choisis(montres.length, avis.length)}</p>
            <Link href="/avis" className="bouton-verre ml-auto">
              {CONFIANCE.tous(avis.length)}
              <Icone nom="avancer" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
