import type { Metadata } from "next";
import Link from "next/link";
import { Autonomie } from "@/components/besoins/autonomie";
import { PageSimple } from "@/components/page/page-simple";
import { AUTONOMIE } from "@/content/besoins/autonomie";
import { QUESTION } from "@/content/besoins/questions";
import { enregistrerSeul, terminerSeul } from "@/lib/besoins/autonomie";
import { ouvrirLien } from "@/lib/besoins/liens";
import { enClair, questionsPosees, seulementLibre } from "@/lib/besoins/saisie";
import type { Reponses } from "@/lib/besoins/valeurs";

export const metadata: Metadata = { title: AUTONOMIE.titre, description: AUTONOMIE.description, robots: { index: false, follow: false } };

function Resume({ reponses }: { reponses: Reponses }) {
  return (
    <>
      <h1 className="titre-section">{AUTONOMIE.merciTitre}</h1>
      <p className="mt-5 text-xl text-pretty">{AUTONOMIE.merci}</p>
      <section aria-labelledby="resume" className="plaque plaque-espace mt-10">
        <h2 id="resume">{AUTONOMIE.resume}</h2>
        <dl className="grid gap-5 text-lg">
          {reponses.libre?.trim() && (
            <div>
              <dt className="text-brume">{AUTONOMIE.libre}</dt>
              <dd className="font-semibold whitespace-pre-line [overflow-wrap:anywhere]">{reponses.libre}</dd>
            </div>
          )}
          {!seulementLibre(reponses) && questionsPosees(reponses).map((q) => (
            <div key={q}>
              <dt className="text-brume">{QUESTION[q]}</dt>
              <dd className="font-semibold whitespace-pre-line [overflow-wrap:anywhere]">{enClair(reponses, q) || AUTONOMIE.sansReponse}</dd>
            </div>
          ))}
        </dl>
      </section>
      <p className="mt-6 text-lg">{AUTONOMIE.corriger}</p>
    </>
  );
}

/** Le lien n'ouvre que ce questionnaire. Le projet calculé et ses prix ne quittent jamais le serveur. */
export default async function PageBesoins({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  const ouvert = await ouvrirLien(jeton);
  return (
    <PageSimple invitation={false}>
      <div className="mx-auto max-w-[44rem] pb-28">
        {!ouvert ? (
          <>
            <h1 className="titre-section">{AUTONOMIE.perimeTitre}</h1>
            <p className="mt-5 text-xl text-pretty">{AUTONOMIE.perime}</p>
          </>
        ) : ouvert.fini ? (
          <Resume reponses={ouvert.reponses} />
        ) : (
          <Autonomie
            accueil={!ouvert.commence}
            depart={ouvert.reponses}
            question={ouvert.question}
            enregistrer={enregistrerSeul.bind(null, jeton)}
            terminer={terminerSeul.bind(null, jeton)}
          />
        )}
        {ouvert && (
          <aside aria-labelledby="donnees" className="mt-14 border-t border-white/15 pt-6 text-brume">
            <h2 id="donnees" className="font-semibold text-lune">{AUTONOMIE.donneesTitre}</h2>
            <p className="mt-2 max-w-[60ch]">{AUTONOMIE.donnees}</p>
            <Link href="/confidentialite" prefetch={false} target="_blank" className="inline-flex min-h-11 items-center underline underline-offset-4">{AUTONOMIE.donneesLien}</Link>
          </aside>
        )}
      </div>
    </PageSimple>
  );
}
