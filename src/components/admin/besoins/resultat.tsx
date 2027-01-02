import { Link } from "@payloadcms/ui";
import type { ReactNode } from "react";
import { BESOINS, COMPARER, LIEN, PROPOSITION, RESULTAT, STATUT } from "@/content/admin/besoins";
import { EXPORT } from "@/content/besoins/export";
import { QUESTION } from "@/content/besoins/questions";
import { nomDocument, type Document } from "@/lib/documents/documents";
import { euros } from "@/lib/documents/regles";
import type { Besoin } from "@/lib/besoins/besoins";
import { famillesPour, type Releves } from "@/lib/besoins/comparatif";
import type { Lien } from "@/lib/besoins/liens";
import type { Montants, Projet, Resultat } from "@/lib/besoins/moteur";
import { projetsDe } from "@/lib/besoins/proposition";
import { enClair, questionsPosees, seulementLibre } from "@/lib/besoins/saisie";
import type { Cout, Tarif } from "@/lib/besoins/valeurs";
import { jour } from "@/lib/contact/affichage";
import { BoutonEnvoi } from "../clients/bouton";
import { Confirmer, Section } from "../clients/fiche";
import { Icone } from "../icone";
import { choisirDevis, desactiverLien, enregistrerNotes, refaireCalcul, rouvrirProposition, supprimerQuestionnaire } from "./actions";
import { CopierPourClaude } from "./export";
import { EditeurProposition } from "./formulaires";
import { EnvoiDuLien } from "./lien";

const Puces = ({ textes }: { textes: readonly string[] }) => <ul className="liste-simple">{textes.map((t) => <li key={t}>{t}</li>)}</ul>;
const Partie = ({ titre, children }: { titre: string; children: ReactNode }) => (<><h3>{titre}</h3>{children}</>);

const parAns = ({ premiereAnnee: a, suivantes: b }: Montants, taxe: string) => {
  const dire = (n: number) => [euros(n, false), taxe].filter(Boolean).join(" ");
  return a === b ? (a === 0 ? euros(0, false) : RESULTAT.parAn(dire(a))) : `${RESULTAT.premiere(dire(a))}, ${RESULTAT.suivantes(dire(b))}`;
};
const cout = ({ premiereAnnee, suivantes, taxe }: Cout) => (premiereAnnee === null || suivantes === null ? RESULTAT.aVerifier : parAns({ premiereAnnee, suivantes }, taxe ?? ""));
const tarif = ({ prix, aPartirDe }: Tarif) => (prix === null ? RESULTAT.aChiffrer : aPartirDe ? RESULTAT.des(euros(prix, false)) : euros(prix, false));

function VueProjet({ projet: p, titre }: { projet: Projet; titre: string }) {
  const totaux = (["TTC", "HT"] as const).filter((t) => p.total[t].premiereAnnee + p.total[t].suivantes > 0);
  return (
    <section aria-label={titre} className="bloc projet">
      <div>
        <p className="font-semibold text-aube">{titre}</p>
        <h2>{p.nom}</h2>
      </div>
      {p.alertes.length > 0 && (
        <ul className="grid gap-2 text-halo" aria-label={RESULTAT.alertes}>
          {p.alertes.map((a) => <li key={a} className="flex items-start gap-2"><Icone nom="retard" />{a}</li>)}
        </ul>
      )}
      <Partie titre={RESULTAT.pourquoi}><Puces textes={p.pourquoi} /></Partie>
      <Partie titre={RESULTAT.lire}><blockquote>{p.explication.join(" ")}</blockquote></Partie>
      <Partie titre={RESULTAT.tarif}>
        <ul className="resume-document">
          {p.tarifs.flatMap((t) => t.choix.map((c) => <li key={`${t.code}${c.nom}`}><span>{p.tarifs.length > 1 ? `${t.nom} : ${c.nom}` : c.nom}</span><span>{tarif(c)}</span></li>))}
          <li><span>{RESULTAT.retouches}</span><span>{euros(p.retouches, false)}</span></li>
        </ul>
      </Partie>
      <details>
        <summary className="lien-fort">{RESULTAT.details}</summary>
        <div className="projet mt-2">
          {p.acces.length > 0 && <Partie titre={RESULTAT.acces}><Puces textes={p.acces} /></Partie>}
          <Partie titre={RESULTAT.outils}><p>{p.outils.join(", ")}</p></Partie>
          <Partie titre={RESULTAT.couts}>
            <dl className="coordonnees">
              {p.couts.flatMap((l) => l.choix.map((c) => <div key={`${l.code}${c.nom}`}><dt>{c.nom}</dt><dd>{cout(c)}{c.note && <span className="block text-brume">{c.note}</span>}</dd></div>))}
              {totaux.map((t) => <div key={t}><dt>{RESULTAT.total}</dt><dd className="font-semibold">{parAns(p.total[t], t)}</dd></div>)}
            </dl>
            {p.total.incomplet && <p className="text-halo">{RESULTAT.incomplet}</p>}
          </Partie>
          {p.limites.length > 0 && <Partie titre={RESULTAT.limites}><Puces textes={p.limites} /></Partie>}
        </div>
      </details>
    </section>
  );
}

const titresDe = (r: Resultat) => [
  ...r.etapes.map((p, i) => (r.etapes.length === 1 ? RESULTAT.conseille : [RESULTAT.etape(i + 1), p.solution === r.conseille?.solution && RESULTAT.principal].filter(Boolean).join(", "))),
  ...(r.alternative ? [r.etapes.length > 1 ? RESULTAT.alternativeEtape : RESULTAT.alternative] : []),
];

function MaProposition({ besoin: b, titres }: { besoin: Besoin; titres: string[] }) {
  if (!b.proposition) return null;
  return (
    <Section id="proposition" titre={PROPOSITION.titre}>
      {b.valideLe ? (
        <>
          <p className="text-brume">{PROPOSITION.validee(jour(b.valideLe))}</p>
          {b.proposition.projets.filter((p) => p.garde).map((p, i) => (
            <div key={i} className="projet">
              <p className="flex flex-wrap justify-between gap-x-6 text-lg font-semibold"><span>{p.nom}</span><span className="tabular-nums">{p.prix === null ? RESULTAT.aChiffrer : euros(p.prix, false)}</span></p>
              {p.texte && <blockquote className="whitespace-pre-line">{p.texte}</blockquote>}
            </div>
          ))}
          <form action={rouvrirProposition}>
            <input type="hidden" name="id" value={b.id} />
            <BoutonEnvoi className="bouton-verre"><Icone nom="remettre" />{PROPOSITION.rouvrir}</BoutonEnvoi>
          </form>
        </>
      ) : (
        <>
          <p className="max-w-[50ch] text-brume">{PROPOSITION.aide}</p>
          {/* La clé repart du nouveau texte quand le calcul est refait. */}
          <EditeurProposition key={b.calculeLe?.getTime()} id={b.id} proposition={b.proposition} titres={titres} />
        </>
      )}
    </Section>
  );
}

/** Le lien du client : tant qu'il n'a pas fini, Bertrand l'envoie, le remplace ou l'éteint. Ensuite, le lien ne montre plus que ses réponses. */
function LienDuClient({ besoin: b, lien }: { besoin: Besoin; lien: Lien | null }) {
  if (b.resultat && !lien) return null;
  return (
    <Section id="lien" titre={LIEN.titre}>
      <p className="max-w-[50ch] text-brume">
        {b.resultat && lien?.finiLe ? LIEN.fini(jour(lien.finiLe)) : lien?.fin ? LIEN.actif(jour(lien.fin)) : lien ? LIEN.eteint : LIEN.aide}
      </p>
      {!b.resultat && <EnvoiDuLien besoin={b.id} telephone={b.telephone} email={b.email} nouveau={Boolean(lien?.fin)} />}
      {lien?.fin && (
        <Confirmer icone="opposition" bouton={LIEN.desactiver} aide={LIEN.desactiverAide}>
          <form action={desactiverLien} className="mt-2">
            <input type="hidden" name="id" value={b.id} />
            <BoutonEnvoi className="bouton-verre text-halo">{LIEN.desactiverOui}</BoutonEnvoi>
          </form>
        </Confirmer>
      )}
    </Section>
  );
}

function AutresFournisseurs({ resultat, releves }: { resultat: Resultat; releves: Releves }) {
  const familles = famillesPour(resultat);
  if (familles.length === 0) return null;
  return (
    <section aria-labelledby="autres" className="bloc projet">
      <h2 id="autres">{RESULTAT.autres}</h2>
      {familles.map((f) => (
        <details key={f.cle}>
          <summary className="lien-fort">{f.titre}</summary>
          <dl className="coordonnees mt-2">
            {f.fournisseurs.map((x) => {
              const vu = releves[x.cle];
              return (
                <div key={x.cle}>
                  <dt>{x.nom}, {x.pays}</dt>
                  <dd>
                    <span className="block font-semibold">{vu ? COMPARER.releve(vu.prix, jour(new Date(`${vu.le}T12:00:00Z`))) : COMPARER.aVerifier}</span>
                    {x.plus.map((t) => <span key={t} className="block"><span className="sr-only">{COMPARER.plus} : </span>+ {t}</span>)}
                    {x.moins.map((t) => <span key={t} className="block text-brume"><span className="sr-only">{COMPARER.moins} : </span>− {t}</span>)}
                  </dd>
                </div>
              );
            })}
          </dl>
        </details>
      ))}
      <Link href="/admin/besoins/comparer" className="lien-fort" prefetch={false}>{BESOINS.comparer}</Link>
    </section>
  );
}

type VueProps = { besoin: Besoin; devis: Document[]; lien: Lien | null; releves: Releves; /** À coller dans Claude. */ texte: string };
export function VueBesoin({ besoin: b, devis, lien, releves, texte }: VueProps) {
  const r = b.resultat;
  const cible = <input type="hidden" name="id" value={b.id} />;
  const titres = r ? titresDe(r) : [];
  const fige = b.statut === "validee";
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-brume">
        <Link href={`/admin/clients/${b.client}`} className="lien-fort" prefetch={false}>{b.nomClient}</Link>
        <span>{b.reference}</span>
        <span className="etiquette text-lune" data-etat={fige ? "accepte" : b.statut}>{STATUT[b.statut]}</span>
      </div>
      <h1 className="titre-ecran">{!r ? RESULTAT.pasFini : !r.conseille ? RESULTAT.etudier : r.etapes.length > 1 ? RESULTAT.etapes(r.etapes.length) : RESULTAT.un}</h1>
      {!r && <Link href={`/admin/besoins/${b.id}/questions`} className="bouton-verre mt-6" prefetch={false}>{BESOINS.reprendre}</Link>}
      {r && b.calculeLe && <p className="mt-3 max-w-[60ch] text-brume">{RESULTAT.calcule(jour(b.calculeLe), r.regles)}</p>}
      <div className="fiche-colonnes">
        <div>
          {b.reponses.libre?.trim() && (
            <section aria-labelledby="libre" className="bloc projet">
              <h2 id="libre">{RESULTAT.libre}</h2>
              <blockquote className="whitespace-pre-line [overflow-wrap:anywhere]">{b.reponses.libre}</blockquote>
            </section>
          )}
          {r && r.motifs.length > 0 && <div className="bloc text-lg text-halo"><Puces textes={r.motifs} /></div>}
          {!r && <LienDuClient besoin={b} lien={lien} />}
          {r && projetsDe(r).map((p, i) => <VueProjet key={titres[i]} projet={p} titre={titres[i]!} />)}
          {r?.pack && (
            <section aria-labelledby="pack" className="bloc projet">
              <h2 id="pack">{r.pack.nom}</h2>
              <p className="text-brume">{RESULTAT.packAide}</p>
              <ul className="liste-simple">{r.pack.inclus.map((t) => <li key={t}>{t}</li>)}</ul>
              <p className="font-semibold">{r.pack.parMois === null ? RESULTAT.aChiffrer : `${euros(r.pack.parMois)} ${RESULTAT.parMois}`}</p>
            </section>
          )}
          {r && <AutresFournisseurs resultat={r} releves={releves} />}
        </div>
        <div>
          {r && r.aClarifier.length > 0 && <Section id="clarifier" titre={RESULTAT.clarifier}><Puces textes={r.aClarifier} /></Section>}
          {r && r.aPrevoir.length > 0 && <Section id="prevoir" titre={RESULTAT.prevoir}><Puces textes={r.aPrevoir} /></Section>}
          <MaProposition besoin={b} titres={r?.pack ? [...titres, RESULTAT.enPlus] : titres} />
          {r && <LienDuClient besoin={b} lien={lien} />}
          <Section id="notes" titre={RESULTAT.notes}>
            <form action={enregistrerNotes} className="grid gap-3">
              {cible}
              <div className="champ">
                <textarea key={b.notes} name="notes" rows={4} maxLength={5000} defaultValue={b.notes} aria-labelledby="notes" aria-describedby="notes-aide" />
                <p id="notes-aide" className="text-brume">{RESULTAT.notesAide}</p>
              </div>
              <BoutonEnvoi className="bouton-verre justify-self-end">{RESULTAT.notesGarder}</BoutonEnvoi>
            </form>
          </Section>
          <Section id="exporter" titre={EXPORT.titre}>
            <p className="max-w-[50ch] text-brume">{EXPORT.aide}</p>
            <div className="flex flex-wrap gap-3">
              <CopierPourClaude texte={texte} />
              <a href={`/besoin-pdf/${b.id}`} target="_blank" className="bouton-verre"><Icone nom="devis" />{EXPORT.pdf}</a>
              {(["csv", "json"] as const).map((f) => <a key={f} href={`/exporter-besoins?format=${f}&id=${b.id}`} className="bouton-verre" download><Icone nom="exporter" />{EXPORT[f]}</a>)}
            </div>
          </Section>
          <Section id="devis" titre={RESULTAT.devis}>
            {devis.length === 0 ? <p className="text-brume">{RESULTAT.devisVide}</p> : (
              <form action={choisirDevis} className="date-precise">
                {cible}
                <div className="champ">
                  <select key={b.devis} name="devis" defaultValue={b.devis ?? ""} aria-labelledby="devis">
                    <option value="">{RESULTAT.devisAucun}</option>
                    {devis.map((d) => <option key={d.id} value={d.id}>{[nomDocument(d), d.contenu.titre].filter(Boolean).join(", ")}</option>)}
                  </select>
                </div>
                <BoutonEnvoi className="bouton-verre">{RESULTAT.devisGarder}</BoutonEnvoi>
              </form>
            )}
            {b.devis && <Link href={`/admin/documents/${b.devis}`} className="lien-fort" prefetch={false}>{nomDocument(devis.find((d) => d.id === b.devis)!)}</Link>}
          </Section>
          {!(r && seulementLibre(b.reponses)) && <Section id="reponses" titre={RESULTAT.reponses}>
            {r && !fige && <p className="text-brume">{BESOINS.recalcul}</p>}
            <dl className="coordonnees">
              {questionsPosees(b.reponses).map((q) => (
                <div key={q}>
                  <dt>{QUESTION[q]}</dt>
                  <dd className="whitespace-pre-line">{enClair(b.reponses, q) || <span className="text-halo">{RESULTAT.sansReponse}</span>}</dd>
                  {!fige && <Link href={`/admin/besoins/${b.id}/questions?question=${q}`} className="lien-fort" aria-label={`${RESULTAT.modifier} : ${QUESTION[q]}`} prefetch={false}>{RESULTAT.modifier}</Link>}
                </div>
              ))}
            </dl>
          </Section>}
          <div className="mt-8 flex flex-wrap items-start gap-3">
            {r && !fige && (
              <Confirmer icone="remettre" bouton={RESULTAT.refaire} aide={RESULTAT.refaireAide}>
                <form action={refaireCalcul} className="mt-2">{cible}<BoutonEnvoi className="bouton-verre text-halo">{RESULTAT.refaireOui}</BoutonEnvoi></form>
              </Confirmer>
            )}
            <Confirmer icone="supprimer" bouton={RESULTAT.supprimer} aide={RESULTAT.supprimerAide}>
              <form action={supprimerQuestionnaire} className="mt-2">{cible}<BoutonEnvoi className="bouton-verre text-halo">{RESULTAT.supprimerOui}</BoutonEnvoi></form>
            </Confirmer>
          </div>
        </div>
      </div>
    </>
  );
}
