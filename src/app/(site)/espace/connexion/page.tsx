import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FormulaireConnexion } from "@/components/espace/acces";
import { PageSimple } from "@/components/page/page-simple";
import { CONNEXION, ESPACE } from "@/content/espace";
import { lireSession } from "@/lib/espace/acces";

export const metadata: Metadata = { title: CONNEXION.titre, description: ESPACE.description, robots: { index: false, follow: false } };

export default async function PageConnexion() {
  if (await lireSession()) redirect("/espace");
  return (
    <PageSimple invitation={false}>
      <div className="mx-auto max-w-xl pb-28">
        <h1 className="titre-section">{CONNEXION.titre}</h1>
        <p className="mt-5 text-xl text-pretty">{CONNEXION.texte}</p>
        <div className="plaque plaque-espace mt-10">
          <FormulaireConnexion />
        </div>
        <p className="mt-6 text-lg">{CONNEXION.oubli}</p>
      </div>
    </PageSimple>
  );
}
