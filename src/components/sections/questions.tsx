import Link from "next/link";
import type { ReactNode } from "react";
import { Contact } from "@/components/contact/contact";
import { Tarifs } from "@/components/tarifs/tarifs";
import { questions } from "@/content/accueil";
import { tarifs, type TypeOffre } from "@/content/tarifs";
import type { Emplacement } from "@/lib/contact/valeurs";

type Props = {
  liste: readonly { question: string; reponse: string }[];
  emplacement: Emplacement;
  /** Limite les prix à une seule offre. */
  pour?: TypeOffre;
};

/** Le prix d'abord, puis les questions de la page. */
export function Questions({ liste, emplacement, pour }: Props) {
  return (
    <section className="px-5 py-24 md:px-12 md:py-36">
      <h2 className="titre-section">{questions.titre}</h2>
      <div className="mt-10 max-w-3xl divide-y divide-white/15 border-y border-white/15">
        <Question question={questions.tarifs.question} ouverte>
          <p>{questions.tarifs.reponse}</p>
          <Tarifs emplacement={emplacement} pour={pour}>
            <Contact emplacement="tarifs" />
            <Link href="/devis" className="mt-4 inline-flex min-h-11 items-center font-semibold underline decoration-aube underline-offset-4">
              {tarifs.devis}
            </Link>
          </Tarifs>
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
        <svg viewBox="0 0 24 24" className="size-6 shrink-0 text-brume transition-transform group-open:rotate-45 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </summary>
      <div className="max-w-[60ch] pb-7 text-lg text-pretty">{children}</div>
    </details>
  );
}
