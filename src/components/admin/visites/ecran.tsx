import { Link } from "@payloadcms/ui";
import { notFound } from "next/navigation";
import type { AdminViewServerProps, Payload } from "payload";
import { Suspense } from "react";
import { PANNES_POSTHOG, VISITES } from "@/content/admin/visites";
import { ErreurPosthog, avoirCle, lireVisites } from "@/lib/visites/posthog";
import { resumer, type Part, type Resume, type Visite } from "@/lib/visites/resume";
import { Cadre } from "../cadre";
import { Cle } from "./cle";

const PERIODES = [1, 7, 30, 90] as const;
type Periode = (typeof PERIODES)[number];

/** Les visites du site, lues dans PostHog à chaque ouverture. */
export function Visites(props: AdminViewServerProps) {
  return (
    <Cadre
      {...props}
      racine={{ label: VISITES.titre, url: "/admin/visites" }}
      ouvrir={async ({ payload, page, params }) => {
        if (page) notFound();
        const cle = await avoirCle(payload);
        const jours = PERIODES.find((p) => String(p) === params.jours) ?? 7;
        return {
          fil: [],
          ecran: (
            <>
              <h1 className="titre-ecran">{VISITES.titre}</h1>
              {cle && (
                <>
                  <nav className="rangee periodes mt-6" aria-label="Période">
                    {PERIODES.map((p) => (
                      <Link key={p} href={`/admin/visites?jours=${p}`} className="filtre" aria-current={p === jours ? "page" : undefined} prefetch={false}>{VISITES.periodes[p]}</Link>
                    ))}
                  </nav>
                  <Suspense key={jours} fallback={<p role="status" className="mt-8 text-lg text-brume">{VISITES.attente}</p>}>
                    <Chiffres payload={payload} jours={jours} />
                  </Suspense>
                </>
              )}
              <Cle presente={cle} />
            </>
          ),
        };
      }}
    />
  );
}

async function lire(payload: Payload, jours: Periode): Promise<{ resume: Resume; coupe: boolean } | { panne: string }> {
  try {
    const { lignes, coupe } = await lireVisites(payload, jours);
    return { resume: resumer(lignes, jours), coupe };
  } catch (erreur) {
    if (erreur instanceof ErreurPosthog) return { panne: PANNES_POSTHOG[erreur.raison] };
    throw erreur;
  }
}

async function Chiffres({ payload, jours }: { payload: Payload; jours: Periode }) {
  const lu = await lire(payload, jours);
  if ("panne" in lu) return <p className="alerte mt-8 text-lg">{lu.panne}</p>;
  const { resume, coupe } = lu;
  if (resume.visites === 0)
    return (
      <div className="mt-8 max-w-[50ch] text-lg">
        <p className="font-semibold">{VISITES.vide}</p>
        <p className="mt-2 text-brume">{VISITES.videAide}</p>
      </div>
    );
  return (
    <>
      <dl className="sommes">
        {(["visiteurs", "visites", "pagesVues", "contacts"] as const).map((c) => (
          <div key={c}>
            <dt>{VISITES.chiffres[c]}</dt>
            <dd>{resume[c].toLocaleString("fr-FR")}</dd>
          </div>
        ))}
      </dl>
      {coupe && <p className="alerte mt-4">{VISITES.coupe}</p>}
      {jours > 1 && <ParJour jours={resume.jours} />}
      <div className="listes-visites">
        {(["pages", "actions", "sources", "lieux", "appareils"] as const).map((l) => resume[l].length > 0 && <Liste key={l} titre={VISITES.listes[l]} parts={resume[l]} />)}
      </div>
      <section className="bloc">
        <h2>{VISITES.dernieres}</h2>
        <ol className="divide-y divide-white/15 p-0">{resume.dernieres.slice(0, 10).map((v) => <Ligne key={v.id} visite={v} />)}</ol>
        {resume.dernieres.length > 10 && (
          <details>
            <summary className="lien-fort cursor-pointer">{VISITES.suite(resume.dernieres.length - 10)}</summary>
            <ol className="divide-y divide-white/15 p-0" start={11}>{resume.dernieres.slice(10).map((v) => <Ligne key={v.id} visite={v} />)}</ol>
          </details>
        )}
      </section>
      <details className="bloc">
        <summary className="lien-fort cursor-pointer">{VISITES.comprendre}</summary>
        <ul className="grid max-w-[60ch] gap-2 text-brume">{VISITES.limites.map((l) => <li key={l}>{l}</li>)}</ul>
      </details>
    </>
  );
}

const dire = (jour: string, options: Intl.DateTimeFormatOptions) => new Date(`${jour}T12:00:00Z`).toLocaleDateString("fr-FR", { timeZone: "UTC", ...options });

function ParJour({ jours }: { jours: Resume["jours"] }) {
  const haut = Math.max(...jours.map((j) => j.visites));
  const court = { day: "numeric", month: "short" } as const;
  return (
    <section className="bloc">
      <h2>{VISITES.parJour}</h2>
      {/* Le même contenu se lit dans le tableau juste dessous. */}
      <div aria-hidden="true">
        <p className="graphique-haut">{haut.toLocaleString("fr-FR")}</p>
        <div className="graphique">
          {jours.map((j) => (
            <span key={j.jour} data-info={VISITES.infobulle(dire(j.jour, { weekday: "short", ...court }), j.visites)}>
              {j.visites > 0 && <i style={{ height: `${(j.visites / haut) * 100}%` }} />}
            </span>
          ))}
        </div>
        <p className="flex justify-between text-brume">
          <span>{dire(jours[0]!.jour, court)}</span>
          <span>{VISITES.periodes[1]}</span>
        </p>
      </div>
      <details>
        <summary className="lien-fort cursor-pointer">{VISITES.tableau}</summary>
        <table className="table-jours">
          <thead><tr><th scope="col">{VISITES.jour}</th><th scope="col">{VISITES.chiffres.visites}</th></tr></thead>
          <tbody>
            {jours.toReversed().map((j) => (
              <tr key={j.jour}><th scope="row">{dire(j.jour, { weekday: "long", day: "numeric", month: "long" })}</th><td>{j.visites}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

function Liste({ titre, parts }: { titre: string; parts: Part[] }) {
  const haut = parts[0]!.nombre;
  return (
    <section className="bloc">
      <h2>{titre}</h2>
      <ul className="barres">
        {parts.map((p) => (
          <li key={p.nom}>
            <span>{p.nom}</span>
            <span className="nombre">{p.nombre.toLocaleString("fr-FR")}</span>
            <i aria-hidden="true" style={{ width: `${(p.nombre / haut) * 100}%` }} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Ligne({ visite: v }: { visite: Visite }) {
  const quand = v.debut.toLocaleString("fr-FR", { timeZone: "Europe/Paris", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const duree = v.secondes < 60 ? VISITES.bref : VISITES.minutes(Math.round(v.secondes / 60));
  return (
    <li className="grid gap-1 py-4">
      <span className="flex flex-wrap justify-between gap-x-4">
        <span className="text-lg font-semibold">{v.lieu ?? VISITES.sansLieu}</span>
        <time dateTime={v.debut.toISOString()} className="text-brume">{quand}</time>
      </span>
      <span className="text-brume">{[v.source, v.appareil, duree].filter(Boolean).join(", ")}</span>
      {v.pages.length > 0 && <span>{v.pages.join(" › ")}</span>}
      {v.actions.length > 0 && <span className="flex flex-wrap gap-2 pt-1">{v.actions.map((a) => <span key={a} className="etiquette">{a}</span>)}</span>}
    </li>
  );
}
