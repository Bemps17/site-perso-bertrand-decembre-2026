import { Logo } from "@/components/ui/logo";
import { prototypes } from "@/content/prototypes";
import { Scene } from "@/scene/scene";

type Prototype = (typeof prototypes.liste)[number];

function images(scene: Prototype["scene"]) {
  return {
    portrait: `/media/prototypes/${scene}-portrait.webp`,
    paysage: `/media/prototypes/${scene}-paysage.webp`,
  };
}

/** Mise en page commune : seule la scène change, pour une comparaison juste. */
export function Essai({ prototype }: { prototype: Prototype }) {
  const autre = prototypes.liste.find((p) => p.slug !== prototype.slug)!;
  const atelier = prototype.scene === "atelier";
  return (
    <main className="px-5 md:px-12">
      <section className="flex min-h-svh flex-col py-6 md:py-10">
        <Logo className="h-8 w-auto self-start md:h-10" />
        <div className={atelier ? "mt-10 md:my-auto md:max-w-[44vw]" : "mt-[9svh] md:mt-[9svh] md:max-w-5xl"}>
          <h1 className="titre titre-moyen">{prototypes.accroche}</h1>
          <p className="mt-5 text-lg md:text-2xl">{prototypes.sousTitre}</p>
          <a
            href="#suite"
            className="mt-7 inline-flex min-h-12 items-center rounded-full bg-aube px-6 text-lg font-semibold text-nuit"
          >
            {prototypes.bouton}
          </a>
        </div>
      </section>
      <section id="suite" className="flex min-h-svh flex-col justify-end py-12">
        <div className="max-w-xl rounded-3xl bg-nuit/75 p-6 md:p-8">
          <h2 className="text-2xl font-semibold">
            {prototypes.essai} : {prototype.nom}
          </h2>
          <p className="mt-3">{prototypes.explication}</p>
          <div className="mt-4 text-sm">
            <Scene
              nom={prototype.scene}
              image={images(prototype.scene)}
              fond={atelier ? images("aube") : undefined}
              mesures
            />
          </div>
          <p className="mt-6 text-sm text-brume">{prototypes.forcer}</p>
          <ul className="mt-1 flex flex-wrap gap-x-5">
            {prototypes.niveaux.map((n) => (
              <li key={n.valeur}>
                <a href={`?niveau=${n.valeur}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                  {n.nom}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={`/prototypes/${autre.slug}`}
            className="mt-4 inline-flex min-h-12 items-center rounded-full border border-brume px-6 font-semibold"
          >
            {prototypes.autre}
          </a>
        </div>
      </section>
    </main>
  );
}
