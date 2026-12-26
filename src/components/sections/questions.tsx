import Link from "next/link";
import type { ReactNode } from "react";
import { Icone } from "@/components/ui/icone";
import { Contact } from "@/components/contact/contact";
import { Tarifs } from "@/components/tarifs/tarifs";
import { questions } from "@/content/accueil";
import { SUR_DEVIS, type TypeOffre } from "@/content/tarifs";
import { lireTarifs } from "@/content/tarifs/lire";
import type { Emplacement } from "@/lib/contact/valeurs";

type Props = {
  liste: readonly { question: string; reponse: string }[];
  emplacement: Emplacement;
  /** Limite les prix à une seule offre. */
  pour?: TypeOffre;
};

/** Le prix d'abord, puis les questions de la page. */
export async function Questions({ liste, emplacement, pour }: Props) {
  const tarifs = await lireTarifs();
  // Une offre peut ne pas avoir de prix : le bouton des tarifs apparaît dès que l'administration en contient un.
  const avecPrix = tarifs.liste.some((t) => (!pour || t.pour === pour) && t.prix !== SUR_DEVIS);
  const versDevis = (
    <Link href="/devis" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-aube underline-offset-4">
      <Icone nom="devis" className="size-4.5" />
      {tarifs.devis}
    </Link>
  );
  return (
    <section id="questions" className="px-5 py-24 md:px-12 md:py-36">
      <h2 className="titre-section">{questions.titre}</h2>
      <div className="plaque mt-10 max-w-3xl divide-y divide-white/15 px-5 md:px-8">
        <Question question={questions.tarifs.question} ouverte>
          <p>{avecPrix ? questions.tarifs.reponse : questions.tarifs.surDevis}</p>
          {avecPrix ? (
            <Tarifs tarifs={tarifs} emplacement={emplacement} pour={pour}>
              <Contact emplacement="tarifs" />
              {versDevis}
            </Tarifs>
          ) : (
            versDevis
          )}
        </Question>
        {liste.map((q) => (
          <Question key={q.question} question={q.question}>
            <p>{q.reponse}</p>
          </Question>
        ))}
      </div>
    </section>
  );
}

function Question({ question, ouverte, children }: { question: string; ouverte?: boolean; children: ReactNode }) {
  return (
    <details open={ouverte} className="group">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-xl font-semibold md:text-2xl [&::-webkit-details-marker]:hidden">
        {question}
        <Icone nom="deplier" className="size-6 text-aube transition-transform group-open:rotate-45 motion-reduce:transition-none" />
      </summary>
      <div className="max-w-[60ch] pb-7 text-lg text-pretty">{children}</div>
    </details>
  );
}
