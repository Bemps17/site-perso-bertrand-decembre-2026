import { Icone } from "@/components/ui/icone";
import { deroule, type Etape } from "@/content/accueil";

/** Les étapes, trois ou cinq, reliées par une lumière qui se lève, de la première à la dernière. */
export function Deroule({ etapes = deroule.etapes, suite }: { etapes?: readonly Etape[]; suite?: string }) {
  return (
    <section className="px-5 py-24 md:px-12 md:py-36">
      <h2 className="titre-section">{deroule.titre}</h2>
      <div className="plaque mt-14 p-6 md:p-10">
      <ol className={`lever-etapes grid gap-12 pl-8 md:gap-10 md:pt-10 md:pl-0 ${etapes.length > 3 ? "md:grid-cols-3 xl:grid-cols-5 xl:gap-8" : "md:grid-cols-3"}`}>
        {etapes.map((etape) => (
          <li key={etape.titre} className="relative">
            <Icone nom={etape.icone} className="mb-4 size-8 text-aube" />
            <h3 className="text-2xl font-semibold text-balance">{etape.titre}</h3>
            <p className="mt-3 max-w-[32ch] text-lg text-brume">{etape.texte}</p>
          </li>
        ))}
      </ol>
      {suite && <p className="mt-12 text-xl font-semibold text-pretty">{suite}</p>}
      </div>
    </section>
  );
}
