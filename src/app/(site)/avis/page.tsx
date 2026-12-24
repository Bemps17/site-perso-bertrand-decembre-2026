import { notFound } from "next/navigation";
import { PageSimple } from "@/components/page/page-simple";
import { UnAvis } from "@/components/sections/avis";
import { Icone } from "@/components/ui/icone";
import { PAGE_AVIS } from "@/content/avis";
import { lireConfiance } from "@/lib/avis/lire";
import { metadonnees } from "@/lib/seo";

export const metadata = metadonnees({ ...PAGE_AVIS, chemin: "/avis" });

const { regles } = PAGE_AVIS;

/** Tous les avis, sans choix, avec les règles que la loi demande d'expliquer. La page n'existe pas tant qu'il n'y en a pas. */
export default async function PageDesAvis() {
  const { avis } = await lireConfiance();
  if (avis.length === 0) notFound();
  return (
    <PageSimple>
      <div className="max-w-7xl">
        <h1 className="titre-section">{PAGE_AVIS.titre}</h1>
        <p className="mt-4 text-xl">{PAGE_AVIS.texte}</p>
        <ul className={`mt-12 grid gap-6 ${avis.length > 1 ? "md:grid-cols-2" : "max-w-3xl"}`}>
          {avis.map((a) => (
            <li key={a.client} className="grid">
              <UnAvis avis={a} />
            </li>
          ))}
        </ul>
        <h2 id="regles" className="mt-20 text-3xl font-bold md:mt-28">{regles.titre}</h2>
        <ul className="mt-8 grid gap-x-12 gap-y-6 md:grid-cols-2">
          {regles.liste.map((r) => (
            <li key={r.icone} className="flex items-start gap-4 text-lg text-pretty">
              <Icone nom={r.icone} className="mt-1 size-6 text-aube" />
              {r.texte}
            </li>
          ))}
        </ul>
      </div>
    </PageSimple>
  );
}
