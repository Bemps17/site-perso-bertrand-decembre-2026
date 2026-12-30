import { notFound } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { JOURNAL, VERSIONS, type Version } from "@/content/admin/versions";
import type { Note } from "@/lib/erreurs/journal";
import { lireErreurs } from "@/lib/erreurs/lire";
import { Cadre } from "../cadre";
import { BoutonEnvoi } from "../clients/bouton";
import { Icone } from "../icone";
import { Copier } from "../securite";
import { marquerReglee } from "./actions";

const DEPOT = "https://github.com/Bemps17/site-perso-bertrand-decembre-2026";

const jour = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("fr-FR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
const moment = (date: Date) => date.toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

/** Le numéro de version, les erreurs du serveur et les nouveautés. */
export function Versions(props: AdminViewServerProps) {
  return (
    <Cadre
      {...props}
      racine={{ label: JOURNAL.titre, url: "/admin/versions" }}
      ouvrir={async ({ payload, page }) => {
        if (page) notFound();
        const erreurs = await lireErreurs(payload);
        const [actuelle] = VERSIONS;
        const commit = process.env.VERCEL_GIT_COMMIT_SHA;
        return {
          fil: [],
          ecran: (
            <>
              <h1 className="titre-ecran">{JOURNAL.enLigne(actuelle.numero)}</h1>
              <p className="mt-3 text-lg text-brume">{process.env.VERCEL_ENV === "preview" ? JOURNAL.apercu : JOURNAL.depuis(jour(actuelle.date))}</p>
              {commit && <a href={`${DEPOT}/commit/${commit}`} target="_blank" rel="noreferrer" className="lien-fort">{JOURNAL.code}</a>}
              <section className="bloc" aria-labelledby="erreurs">
                <h2 id="erreurs">{JOURNAL.erreurs}</h2>
                {erreurs.length === 0 ? (
                  <p className="flex items-center gap-2 text-lg"><Icone nom="valide" className="size-5 text-aube" />{JOURNAL.aucune}</p>
                ) : (
                  <>
                    <p className="max-w-[60ch] text-brume">{JOURNAL.erreursAide}</p>
                    <ul className="list-none divide-y divide-white/15 p-0">{erreurs.map((e) => <Erreur key={e.id} note={e} />)}</ul>
                  </>
                )}
                <p className="max-w-[60ch] text-brume">{JOURNAL.limites}</p>
              </section>
              <section className="bloc" aria-labelledby="nouveautes">
                <h2 id="nouveautes">{JOURNAL.nouveautes}</h2>
                <ol className="list-none divide-y divide-white/15 p-0">{VERSIONS.map((v, i) => <Nouveautes key={v.numero} version={v} ouverte={i === 0} />)}</ol>
              </section>
            </>
          ),
        };
      }}
    />
  );
}

function Erreur({ note: e }: { note: Note }) {
  const texte = [
    `Erreur sur mon site, version ${e.version}`,
    JOURNAL.sortes[e.sorte],
    `Où : ${e.lieu}`,
    `Code : ${e.code}`,
    `${JOURNAL.fois(e.nombre)}, première le ${moment(e.premiere)}, dernière le ${moment(e.derniere)}`,
    e.trace,
  ].filter(Boolean).join("\n");
  return (
    <li className="grid gap-1 py-4">
      <span className="text-lg font-semibold">{JOURNAL.sortes[e.sorte]}</span>
      <span className="text-brume">{JOURNAL.fois(e.nombre)}. {JOURNAL.derniere(moment(e.derniere))}.</span>
      <code className="code-erreur">{e.lieu} · {e.code}</code>
      <div className="flex flex-wrap justify-end gap-3 pt-2">
        <form action={marquerReglee}>
          <input type="hidden" name="id" value={e.id} />
          <BoutonEnvoi className="bouton-verre bouton-court">{JOURNAL.reglee}</BoutonEnvoi>
        </form>
        <Copier texte={texte} libelle={JOURNAL.copier} className="bouton-plein bouton-court" />
      </div>
    </li>
  );
}

function Nouveautes({ version: v, ouverte }: { version: Version; ouverte: boolean }) {
  return (
    <li>
      <details open={ouverte} className="version">
        <summary>
          <span className="numero">{v.numero}</span>
          <span className="min-w-0">
            <span className="block text-lg font-semibold">{v.titre}</span>
            <time dateTime={v.date} className="text-brume">{jour(v.date)}</time>
          </span>
          <Icone nom="ouvrir" className="fleche size-5" />
        </summary>
        {(["site", "administration", "corrections"] as const).map((g) => v[g] && (
          <div key={g} className="pb-4">
            <h3>{JOURNAL.groupes[g]}</h3>
            <ul>{v[g].map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
        ))}
      </details>
    </li>
  );
}
