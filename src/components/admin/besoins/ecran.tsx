import { Link } from "@payloadcms/ui";
import { notFound, redirect } from "next/navigation";
import { after } from "next/server";
import type { AdminViewServerProps } from "payload";
import { Questionnaire } from "@/components/besoins/questionnaire";
import { BESOINS, COMPARER, PRIX } from "@/content/admin/besoins";
import { besoinsAExporter, lireBesoin, lireCatalogue, lireReleves } from "@/lib/besoins/besoins";
import { pourClaude } from "@/lib/besoins/export";
import { lireLien, marquerVu } from "@/lib/besoins/liens";
import { prixARevoir, tropVieux } from "@/lib/besoins/moteur";
import { QUESTIONS } from "@/lib/besoins/valeurs";
import { jourDe } from "@/lib/clients/regles";
import { documentsDuClient } from "@/lib/documents/documents";
import { Cadre } from "../cadre";
import { enregistrerEntretien, terminerEntretien } from "./actions";
import { EditeurComparatif } from "./comparatif";
import { EditeurPrix } from "./formulaires";
import { ListeBesoins } from "./liste";
import { VueBesoin } from "./resultat";

/** Tout l'espace « Besoins » : la liste, un entretien, son résultat, et les prix. */
export function Besoins(props: AdminViewServerProps) {
  return (
    <Cadre
      {...props}
      racine={{ label: BESOINS.titre, url: "/admin/besoins" }}
      ouvrir={async ({ payload, page, suite, params }) => {
        if (/^\d{1,9}$/.test(page) && (!suite || suite === "questions")) {
          const besoin = await lireBesoin(payload, Number(page));
          if (!besoin) notFound();
          const fil = [{ label: besoin.reference, url: `/admin/besoins/${page}` }];
          if (!suite) {
            const [documents, lien, releves, aExporter] = await Promise.all([documentsDuClient(payload, besoin.client), lireLien(payload, besoin.id), lireReleves(payload), besoinsAExporter(payload, besoin.id)]);
            if (lien?.finiLe) after(() => marquerVu(payload, besoin.id));
            return { fil, ecran: <VueBesoin besoin={besoin} devis={documents.filter((d) => d.sorte === "devis")} lien={lien} releves={releves} texte={pourClaude(aExporter, releves)} /> };
          }
          // Une proposition validée se rouvre avant de toucher aux réponses.
          if (besoin.statut === "validee") redirect(`/admin/besoins/${page}`);
          return {
            fil: [...fil, { label: besoin.nomClient }],
            ecran: (
              <Questionnaire
                depart={besoin.reponses}
                question={QUESTIONS.find((q) => q === params.question) ?? besoin.question}
                enregistrer={enregistrerEntretien.bind(null, besoin.id)}
                terminer={terminerEntretien.bind(null, besoin.id)}
                fin={BESOINS.voirResultat}
                finAvant
                note={besoin.resultat ? BESOINS.recalcul : undefined}
              >
                <Link href={`/admin/clients/${besoin.client}`} className="lien-fort" prefetch={false}>{besoin.nomClient}</Link>
              </Questionnaire>
            ),
          };
        }
        if (suite) notFound();
        if (page === "") return { fil: [], ecran: <ListeBesoins payload={payload} /> };
        if (page === "prix") {
          const catalogue = await lireCatalogue(payload);
          const aujourdhui = jourDe(new Date());
          return {
            fil: [{ label: PRIX.titre }],
            ecran: (
              <>
                <h1 className="titre-ecran">{PRIX.titre}</h1>
                <p className="mt-3 max-w-[60ch] text-brume">{PRIX.aide}</p>
                <EditeurPrix catalogue={catalogue} anciens={prixARevoir(catalogue, aujourdhui)} aujourdhui={aujourdhui} />
              </>
            ),
          };
        }
        if (page === "comparer") {
          const releves = await lireReleves(payload);
          const aujourdhui = jourDe(new Date());
          return {
            fil: [{ label: COMPARER.titre }],
            ecran: (
              <>
                <h1 className="titre-ecran">{COMPARER.titre}</h1>
                <p className="mt-3 max-w-[60ch] text-brume">{COMPARER.aide}</p>
                <EditeurComparatif releves={releves} anciens={Object.keys(releves).filter((c) => tropVieux(releves[c]!.le, aujourdhui))} aujourdhui={aujourdhui} />
              </>
            ),
          };
        }
        notFound();
      }}
    />
  );
}
