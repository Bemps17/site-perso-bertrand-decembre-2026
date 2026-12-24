import Link from "next/link";
import { Ecrans } from "@/components/realisations/ecrans";
import { travaux } from "@/content/accueil";
import { presentation } from "@/content/realisations";
import { lireRealisations } from "@/content/realisations/lire";
import { LienDemo } from "@/components/realisations/lien-demo";
import { Icone } from "@/components/ui/icone";
import { Orbite } from "./orbite";

/** Les réalisations défilent sur une orbite : l'écran du milieu fait face, les autres tournent. */
export async function Travaux() {
  const { vedettes } = await lireRealisations();
  return (
    <section className="py-24 md:py-36" aria-labelledby="travaux">
      <Orbite titre={travaux.titre}>
        {vedettes.map((r) => (
          <li key={r.slug} className="ecran relative w-(--ecran-l) shrink-0 snap-center">
            <Ecrans {...r} vers={r.slug} />
            <div className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div>
                <h3 className="text-2xl font-bold md:text-3xl">
                  <Link href={`/realisations/${r.slug}`} className="underline decoration-white/30 decoration-1 underline-offset-8 hover:decoration-aube">
                    {r.nom}
                  </Link>
                </h3>
                <p className="mt-1 text-lg">{r.resume}</p>
                <p className="mt-1 text-brume">{presentation(r)}</p>
              </div>
              {r.lien && <LienDemo href={r.lien} slug={r.slug} nom={r.nom} />}
            </div>
          </li>
        ))}
      </Orbite>
      <div className="mt-4 px-5 text-center md:px-12">
        <Link href="/realisations" className="bouton-verre">
          {travaux.toutes}
          <Icone nom="avancer" />
        </Link>
      </div>
    </section>
  );
}
