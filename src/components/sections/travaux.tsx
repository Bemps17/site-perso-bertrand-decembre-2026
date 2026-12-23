import Image from "next/image";
import { travaux } from "@/content/accueil";
import { realisations, type Realisation } from "@/content/realisations";
import { LienDemo } from "./lien-demo";
import { Orbite } from "./orbite";

const TELEPHONE = 1000;

/** Les réalisations défilent sur une orbite : l'écran du milieu fait face, les autres tournent. */
export function Travaux() {
  return (
    <section className="py-24 md:py-36" aria-labelledby="travaux">
      <Orbite titre={travaux.titre}>
        {realisations.map((r) => (
          <li key={r.slug} className="ecran relative w-(--ecran-l) shrink-0 snap-center">
            <Ecrans {...r} />
            <div className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div>
                <h3 className="text-2xl font-bold md:text-3xl">{r.nom}</h3>
                <p className="mt-1 text-lg">{r.resume}</p>
                <p className="mt-1 text-brume">
                  {r.cadre}. {r.formats.join(" et ").replace(" et Appli", " et appli")}.
                </p>
              </div>
              {r.lien && <LienDemo href={r.lien} slug={r.slug} nom={r.nom} />}
            </div>
          </li>
        ))}
      </Orbite>
    </section>
  );
}

function Ecrans({ captures }: Realisation) {
  const [grande, petite] = captures;
  if (grande.largeur < TELEPHONE)
    return (
      <div className="ecrans flex aspect-square items-center justify-center gap-[6%] md:aspect-[16/10]">
        {captures.map((c) => (
          <Image
            key={c.fichier}
            src={c.fichier}
            alt={c.alt}
            width={c.largeur}
            height={c.hauteur}
            sizes="(min-width: 768px) 300px, 40vw"
            className="h-auto w-[42%] rounded-[1.1rem] border border-white/20 shadow-2xl shadow-black md:w-[27%] md:rounded-[1.75rem]"
          />
        ))}
      </div>
    );
  return (
    <div className="ecrans relative aspect-square md:aspect-[16/10]">
      <Image
        src={grande.fichier}
        alt={grande.alt}
        width={grande.largeur}
        height={grande.hauteur}
        sizes="(min-width: 1200px) 960px, 84vw"
        className="h-auto w-full rounded-lg border border-white/20 md:w-[94%] md:rounded-2xl"
      />
      <Image
        src={petite.fichier}
        alt={petite.alt}
        width={petite.largeur}
        height={petite.hauteur}
        sizes="(min-width: 768px) 230px, 40vw"
        className="absolute right-0 bottom-0 h-auto w-[36%] rounded-[1.1rem] border border-white/25 shadow-2xl shadow-black md:w-[23%] md:rounded-[1.5rem]"
      />
    </div>
  );
}
