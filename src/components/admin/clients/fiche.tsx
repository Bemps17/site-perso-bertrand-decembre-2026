import { Link } from "@payloadcms/ui";
import type { ReactNode } from "react";
import { CLIENTS, CONTACT_CHOIX, DELAI, ECHANGE, ETAPE, FICHE, METIER, ORIGINE } from "@/content/admin/clients";
import { DOCUMENTS } from "@/content/admin/documents";
import type { Client, Echange } from "@/lib/clients/fiches";
import { echeanceLisible, jourDe } from "@/lib/clients/regles";
import { CONTACTS, DELAIS, ETAPES, type Delai, type SorteEchange } from "@/lib/clients/valeurs";
import { jour, numeroLisible, quand } from "@/lib/contact/affichage";
import type { Document } from "@/lib/documents/documents";
import { creer } from "../documents/actions";
import { LigneDocument } from "../documents/ligne";
import { Icone, type NomIcone } from "../icone";
import { choisirEtape, garder, noter, noterOpposition, prevoir, suiteFaite, supprimerFiche } from "./actions";
import { BoutonEnvoi } from "./bouton";

const delais = Object.keys(DELAIS) as Delai[];
const ICONES: Record<SorteEchange, NomIcone> = {
  appel: "rappel", message: "whatsapp", email: "email", rdv: "calendrier", note: "note", demande: "demandes", etape: "etape", opposition: "opposition", document: "devis",
};

export function Section({ id, titre, children }: { id: string; titre: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="bloc">
      <h2 id={id}>{titre}</h2>
      {children}
    </section>
  );
}

export function Confirmer({ icone, bouton, aide, principal = false, children }: { icone: NomIcone; bouton: string; aide: string; principal?: boolean; children: ReactNode }) {
  return (
    <details className="confirmer">
      <summary className={principal ? "bouton-plein" : "bouton-verre"}>
        <Icone nom={icone} />
        {bouton}
      </summary>
      <p className="mt-3 max-w-[45ch] text-brume">{aide}</p>
      {children}
    </details>
  );
}

function Suite({ client: c }: { client: Client }) {
  const echeance = c.actionLe && echeanceLisible(c.actionLe);
  const cible = <input type="hidden" name="id" value={c.id} />;
  const choisir = (
    <form action={prevoir} className="grid gap-4">
      {cible}
      <div className="champ">
        <label htmlFor="action">{FICHE.suiteQuoi}</label>
        <input id="action" name="action" defaultValue={c.action ?? ""} placeholder={FICHE.suiteDefaut} maxLength={200} autoComplete="off" />
      </div>
      <div className="flex flex-wrap gap-2">
        {delais.map((d) => (
          <BoutonEnvoi key={d} name="delai" value={d} className="bouton-verre bouton-court">{DELAI[d]}</BoutonEnvoi>
        ))}
      </div>
      <div className="date-precise">
        <div className="champ">
          <label htmlFor="jour">{FICHE.suiteDate}</label>
          <input id="jour" name="jour" type="date" min={jourDe(new Date())} defaultValue={c.actionLe ? jourDe(c.actionLe) : undefined} />
        </div>
        <BoutonEnvoi className="bouton-verre">{FICHE.suiteFixer}</BoutonEnvoi>
      </div>
    </form>
  );
  if (!echeance)
    return (
      <>
        <p className="text-brume">{FICHE.suiteVide}</p>
        {choisir}
      </>
    );
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p>
          <span className="block text-lg font-semibold">{c.action}</span>
          <span className={`flex items-center gap-2 ${echeance.retard ? "font-semibold text-halo" : "text-brume"}`}>
            {echeance.retard && <Icone nom="retard" className="size-4.5" />}
            {echeance.texte}
          </span>
        </p>
        <form action={suiteFaite} className="ml-auto">
          {cible}
          <BoutonEnvoi className="bouton-verre">
            <Icone nom="valide" />
            {FICHE.suiteFaite}
          </BoutonEnvoi>
        </form>
      </div>
      <details key={`${c.action}-${c.actionLe?.getTime()}`} className="confirmer">
        <summary className="lien-fort">{FICHE.suiteChanger}</summary>
        <div className="mt-3">{choisir}</div>
      </details>
    </>
  );
}

function DocumentsDuClient({ client, documents }: { client: number; documents: Document[] }) {
  return (
    <Section id="documents" titre={DOCUMENTS.fiche}>
      {documents.length === 0 ? (
        <p className="text-brume">{DOCUMENTS.ficheVide}</p>
      ) : (
        <ul className="divide-y divide-white/15">
          {documents.map((d) => (
            <LigneDocument key={d.id} document={d} avecClient={false} />
          ))}
        </ul>
      )}
      <form action={creer} className="flex flex-wrap justify-end gap-3 md:justify-start">
        <input type="hidden" name="client" value={client} />
        <BoutonEnvoi name="sorte" value="facture" className="bouton-verre">{DOCUMENTS.nouvelleFacture}</BoutonEnvoi>
        <BoutonEnvoi name="sorte" value="devis" className="bouton-verre">
          <Icone nom="devis" />
          {DOCUMENTS.nouveauDevis}
        </BoutonEnvoi>
      </form>
    </Section>
  );
}

export function FicheClient({ client: c, echanges, documents, espace, besoins }: { client: Client; echanges: Echange[]; documents: Document[]; espace: ReactNode; besoins: ReactNode }) {
  const facture = documents.some((d) => d.signe || (d.sorte !== "devis" && d.numero));
  const cible = <input type="hidden" name="id" value={c.id} />;
  const lignes: [string, ReactNode][] = [
    [FICHE.champs.interlocuteur, c.interlocuteur],
    [FICHE.champs.telephone, c.telephone && numeroLisible(c.telephone)],
    [FICHE.champs.email, c.email],
    [FICHE.champs.site, c.site && <a key="site" href={c.site} target="_blank" rel="noreferrer" className="lien-fort">{c.site.replace(/^https?:\/\/|\/$/g, "")}</a>],
    [FICHE.champs.adresse, [c.adresse, [c.codePostal, c.ville].filter(Boolean).join(" ")].filter(Boolean).join(", ")],
    [FICHE.champs.metier, c.metier && METIER[c.metier]],
    [FICHE.champs.siret, c.siret],
    [FICHE.creee, `${jour(c.creeLe)}. ${ORIGINE[c.origine]}${c.origineDetail ? ` (${c.origineDetail})` : ""}`],
  ];

  return (
    <>
      <h1 className="titre-ecran [overflow-wrap:anywhere]">{c.nom}</h1>
      <p className="mt-2 text-brume">{[c.interlocuteur, c.metier && METIER[c.metier], c.ville].filter(Boolean).join(" · ")}</p>

      {c.nePlusContacter ? (
        <p className="mt-5 flex items-center gap-2 text-lg font-semibold text-halo">
          <Icone nom="opposition" />
          {FICHE.opposee}
        </p>
      ) : (
        <div className="mt-5 flex flex-wrap justify-end gap-3 md:justify-start">
          {c.email && (
            <a className={c.telephone ? "bouton-verre" : "bouton-plein"} href={`mailto:${c.email}`}>
              <Icone nom="email" />
              Écrire
            </a>
          )}
          {c.telephone && (
            <>
              <a className="bouton-verre" href={`https://wa.me/${c.telephone.slice(1)}`} target="_blank" rel="noreferrer">
                <Icone nom="whatsapp" />
                WhatsApp
              </a>
              <a className="bouton-plein" href={`tel:${c.telephone}`}>
                <Icone nom="rappel" />
                Appeler
              </a>
            </>
          )}
          {!c.telephone && !c.email && (
            <Link href={`/admin/clients/${c.id}/modifier`} className="bouton-plein" prefetch={false}>
              <Icone nom="ajouter" />
              Ajouter un téléphone
            </Link>
          )}
        </div>
      )}

      {c.aEffacer && (
        <div className="rappel-securite flex-wrap">
          <p className="max-w-[50ch] flex-1 basis-64">{FICHE.effacer}</p>
          <form action={garder}>
            {cible}
            <BoutonEnvoi className="bouton-verre">
              <Icone nom="remettre" />
              {CLIENTS.garder}
            </BoutonEnvoi>
          </form>
        </div>
      )}

      <div className="fiche-colonnes">
        <div>
          <Section id="etape" titre={FICHE.etape}>
            <form action={choisirEtape} className="rangee etapes-client">
              {cible}
              {ETAPES.map((e) => (
                <BoutonEnvoi key={e} name="etape" value={e} className="filtre" aria-pressed={e === c.etape}>{ETAPE[e]}</BoutonEnvoi>
              ))}
            </form>
          </Section>

          {!c.nePlusContacter && (
            <Section id="suite" titre={FICHE.suite}>
              <Suite client={c} />
            </Section>
          )}

          <DocumentsDuClient client={c.id} documents={documents} />

          {besoins}

          {espace}

          <Section id="noter" titre={FICHE.noter}>
            {/* La clé vide le formulaire une fois l'échange noté. */}
            <form key={echanges[0]?.id ?? 0} action={noter} className="grid gap-4">
              {cible}
              <fieldset className="choix">
                <legend className="sr-only">Type d’échange</legend>
                {CONTACTS.map((s, i) => (
                  <label key={s}>
                    <input type="radio" name="contact" value={s} defaultChecked={i === 0} />
                    <Icone nom={ICONES[s]} />
                    {CONTACT_CHOIX[s]}
                  </label>
                ))}
              </fieldset>
              <div className="champ">
                <label htmlFor="texte">{FICHE.noterQuoi}</label>
                <textarea id="texte" name="texte" rows={3} maxLength={5000} />
              </div>
              <div className="date-precise">
                <div className="champ">
                  <label htmlFor="delai">{FICHE.noterSuite}</label>
                  <select id="delai" name="delai" defaultValue="">
                    <option value="">{FICHE.noterPasDeSuite}</option>
                    {delais.map((d) => (
                      <option key={d} value={d}>{DELAI[d]}</option>
                    ))}
                  </select>
                </div>
                <BoutonEnvoi className="bouton-verre">
                  <Icone nom="valide" />
                  {FICHE.noterBouton}
                </BoutonEnvoi>
              </div>
            </form>
          </Section>
        </div>

        <div>
          <Section id="historique" titre={FICHE.historique}>
            <ol className="historique">
              {echanges.map((e) => (
                <li key={e.id}>
                  <Icone nom={ICONES[e.sorte]} className="size-5 text-aube" />
                  <div>
                    <p className="font-semibold">{ECHANGE[e.sorte]}{(e.sorte === "etape" || e.sorte === "opposition") && e.texte ? ` : ${e.texte}` : ""}</p>
                    {e.texte && e.sorte !== "etape" && e.sorte !== "opposition" && <p className="whitespace-pre-line [overflow-wrap:anywhere]">{e.texte}</p>}
                    <p className="text-brume">{quand(e.le)}</p>
                  </div>
                </li>
              ))}
              <li>
                <Icone nom="ajouter" className="size-5 text-aube" />
                <div>
                  <p className="font-semibold">{FICHE.creee}</p>
                  <p className="text-brume">{quand(c.creeLe)}</p>
                </div>
              </li>
            </ol>
          </Section>

          <Section id="coordonnees" titre={FICHE.coordonnees}>
            <dl className="coordonnees">
              {lignes.filter(([, v]) => v).map(([nom, valeur]) => (
                <div key={nom}>
                  <dt>{nom}</dt>
                  <dd>{valeur}</dd>
                </div>
              ))}
              {c.notes && (
                <div>
                  <dt>{FICHE.champs.notes}</dt>
                  <dd className="whitespace-pre-line">{c.notes}</dd>
                </div>
              )}
            </dl>
            <Link href={`/admin/clients/${c.id}/modifier`} className="bouton-verre justify-self-start" prefetch={false}>
              <Icone nom="modifier" />
              {FICHE.modifier}
            </Link>
          </Section>

          <div className="mt-8 flex flex-wrap items-start gap-3">
            {facture ? (
              <p className="max-w-[45ch] text-brume">{FICHE.supprimerNon}</p>
            ) : (
              <Confirmer icone="supprimer" bouton={FICHE.supprimer} aide={FICHE.supprimerAide}>
                <form action={supprimerFiche} className="mt-2">
                  {cible}
                  <BoutonEnvoi className="bouton-verre text-halo">{FICHE.supprimerOui}</BoutonEnvoi>
                </form>
              </Confirmer>
            )}
            {c.nePlusContacter ? (
              <form action={noterOpposition}>
                {cible}
                <BoutonEnvoi className="bouton-verre">
                  <Icone nom="remettre" />
                  {FICHE.oppositionLever}
                </BoutonEnvoi>
              </form>
            ) : (
              <Confirmer icone="opposition" bouton={FICHE.opposition} aide={FICHE.oppositionAide}>
                <form action={noterOpposition} className="mt-2">
                  {cible}
                  <input type="hidden" name="oui" value="1" />
                  <BoutonEnvoi className="bouton-verre text-halo">{FICHE.oppositionOui}</BoutonEnvoi>
                </form>
              </Confirmer>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
