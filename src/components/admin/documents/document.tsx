import { Link } from "@payloadcms/ui";
import type { ReactNode } from "react";
import { CORRIGER, DOCUMENT, MANQUE, MOYEN, PDF } from "@/content/admin/documents";
import { jourDe } from "@/lib/clients/regles";
import { nomDocument, resteAFacturer, type Complet, type Signature } from "@/lib/documents/documents";
import { FACTURE_ELECTRONIQUE, MOYENS, euros, manques, montantLigne, totaux, type Manque } from "@/lib/documents/regles";
import { jour, quand } from "@/lib/contact/affichage";
import { BoutonEnvoi } from "../clients/bouton";
import { Confirmer, Section } from "../clients/fiche";
import { Icone } from "../icone";
import { annulerFacture, facturerDevis, finaliserDocument, jeterBrouillon, noterPaiement, noterReponse, refaireDevis } from "./actions";
import { Envoyer } from "./envoyer";
import { Etiquette, LigneDocument } from "./ligne";

const OU: Record<Manque, keyof typeof CORRIGER> = {
  titre: "document", lignes: "document", montant: "document", realiseLe: "document", "client-adresse": "client", nom: "reglages", siret: "reglages", adresse: "reglages", contact: "reglages",
};

function Finaliser({ complet: { document: d, client, reglages }, cible }: { complet: Complet; cible: ReactNode }) {
  const sorte = d.sorte === "devis" ? "devis" : "facture";
  const manque = manques(d.sorte, d.part, d.contenu, reglages.emetteur, client);
  const liens = { document: `/admin/documents/${d.id}/modifier`, client: `/admin/clients/${d.client}/modifier`, reglages: "/admin/globals/facturation" };
  const endroits = [...new Set(manque.map((m) => OU[m]))];
  return (
    <>
      <p className="mt-5 max-w-[55ch] text-lg text-brume">{DOCUMENT.brouillon}</p>
      {sorte === "facture" && jourDe(new Date()) >= FACTURE_ELECTRONIQUE && <p className="alerte mt-3 max-w-[55ch]">{DOCUMENT.electronique}</p>}
      {manque.length > 0 && (
        <div className="rappel-securite flex-wrap">
          <Icone nom="retard" className="size-6 text-aube" />
          <p className="max-w-[50ch] flex-1 basis-64">
            {DOCUMENT.manque} : {manque.map((m) => MANQUE[m]).join(", ")}.
          </p>
          {endroits.map((e) => (
            <Link key={e} href={liens[e]} className="bouton-verre" prefetch={false}>{CORRIGER[e]}</Link>
          ))}
        </div>
      )}
      <div className="actions-document">
        <a href={`/document-pdf/${d.id}`} target="_blank" className="bouton-verre">
          <Icone nom="voir" />
          {DOCUMENT.voir}
        </a>
        <Link href={liens.document} className={manque.length > 0 ? "bouton-plein" : "bouton-verre"} prefetch={false}>
          <Icone nom="modifier" />
          {DOCUMENT.modifier}
        </Link>
        {manque.length === 0 && (
          <Confirmer icone="valide" bouton={DOCUMENT.finaliser} aide={DOCUMENT.finaliserAide[sorte]} principal>
            <form action={finaliserDocument} className="mt-3">
              {cible}
              <BoutonEnvoi className="bouton-plein">{DOCUMENT.finaliserOui[sorte]}</BoutonEnvoi>
            </form>
          </Confirmer>
        )}
      </div>
    </>
  );
}

function Facturer({ complet: { document: d, lies }, cible }: { complet: Complet; cible: ReactNode }) {
  const { acompte, reste, total, fini, enCours } = resteAFacturer(d, lies);
  // Une facture commencée se trouve juste en dessous, dans les documents liés.
  if (enCours) return null;
  return (
    <Section id="facturer" titre={DOCUMENT.facturer}>
      {fini ? (
        <p className="text-brume">{DOCUMENT.facturerFini}</p>
      ) : (
        <form action={facturerDevis} className="flex flex-wrap justify-end gap-3 md:justify-start">
          {cible}
          <BoutonEnvoi name="quoi" value="reste" className={acompte > 0 ? "bouton-verre" : "bouton-plein"}>
            {reste < total ? DOCUMENT.facturerSolde(euros(reste, false)) : DOCUMENT.facturerTout(euros(total, false))}
          </BoutonEnvoi>
          {acompte > 0 && <BoutonEnvoi name="quoi" value="acompte" className="bouton-plein">{DOCUMENT.facturerAcompte(euros(acompte, false))}</BoutonEnvoi>}
        </form>
      )}
    </Section>
  );
}

function Paiement({ complet: { document: d }, cible }: { complet: Complet; cible: ReactNode }) {
  if (d.etat === "annule") return null;
  return (
    <Section id="paiement" titre={DOCUMENT.paiement}>
      {d.etat === "paye" ? (
        <form action={noterPaiement} className="flex flex-wrap items-center gap-4">
          {cible}
          <p className="flex items-center gap-2 text-lg font-semibold">
            <Icone nom="valide" className="size-5 text-aube" />
            {DOCUMENT.payeeLe(jour(d.payeLe!), MOYEN[d.moyen!])}
          </p>
          <BoutonEnvoi name="non" value="1" className="lien-fort">{DOCUMENT.impayer}</BoutonEnvoi>
        </form>
      ) : (
        <form action={noterPaiement} className="paiement">
          {cible}
          <div className="champ">
            <label htmlFor="jour">{DOCUMENT.payeLe}</label>
            <input id="jour" name="jour" type="date" required defaultValue={jourDe(new Date())} max={jourDe(new Date())} />
          </div>
          <div className="champ">
            <label htmlFor="moyen">{DOCUMENT.moyen}</label>
            <select id="moyen" name="moyen">
              {MOYENS.map((m) => (
                <option key={m} value={m}>{MOYEN[m]}</option>
              ))}
            </select>
          </div>
          <BoutonEnvoi className="bouton-plein">
            <Icone nom="valide" />
            {DOCUMENT.payer}
          </BoutonEnvoi>
        </form>
      )}
    </Section>
  );
}

function Preuve({ id, signature: s }: { id: number; signature: Signature }) {
  const { preuves } = DOCUMENT;
  const lignes: [string, string][] = [
    [preuves.accord, s.accord], [preuves.email, s.email], [preuves.acces, jour(s.accesOuvertLe)], [preuves.ip, s.ip], [preuves.navigateur, s.navigateur], [preuves.empreinte, s.pdfEmpreinte],
  ];
  return (
    <Section id="signature" titre={DOCUMENT.signature}>
      <p className="flex items-center gap-2 text-lg font-semibold">
        <Icone nom="valide" className="size-5 text-aube" />
        {DOCUMENT.signePar(s.nom, quand(s.signeLe))}
      </p>
      <details className="confirmer">
        <summary className="lien-fort">{DOCUMENT.preuve}</summary>
        <dl className="coordonnees mt-3">
          {lignes.map(([nom, valeur]) => (
            <div key={nom}>
              <dt>{nom}</dt>
              <dd className="[overflow-wrap:anywhere]">{valeur}</dd>
            </div>
          ))}
        </dl>
        <a href={`/document-pdf/${id}?original`} target="_blank" className="bouton-verre mt-4">
          <Icone nom="voir" />
          {DOCUMENT.original}
        </a>
      </details>
    </Section>
  );
}

export function VueDocument(complet: Complet) {
  const { document: d, lies } = complet;
  const { contenu } = d;
  const t = totaux(contenu);
  const nom = nomDocument(d);
  const cible = <input type="hidden" name="id" value={d.id} />;
  const facture = d.sorte === "facture";
  const annulable = facture && (d.etat === "emis" || d.etat === "paye");
  const sommes: [string, number][] = [
    ...(t.remise > 0 ? ([[PDF.sousTotal, t.sousTotal], [PDF.remise, -t.remise]] as [string, number][]) : []),
    ...(contenu.deductions.length > 0 ? ([[PDF.total, t.total], ...contenu.deductions.map((x) => [PDF.deduit(x.numero), -x.montant])] as [string, number][]) : []),
  ];

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="titre-ecran">{nom}</h1>
        <Etiquette document={d} />
      </div>
      <p className="mt-2 text-lg text-brume">
        <Link href={`/admin/clients/${d.client}`} className="lien-fort" prefetch={false}>{d.nomClient}</Link>
        {contenu.titre && ` · ${contenu.titre}`}
      </p>
      <p className="mt-4 text-3xl font-semibold tabular-nums">{euros(d.net, false)}</p>
      {d.emisLe && (
        <p className="mt-1 text-brume">
          {DOCUMENT.emisLe} {jour(d.emisLe)}
          {d.limiteLe && d.sorte !== "avoir" && `. ${DOCUMENT.limite[d.sorte]} ${jour(d.limiteLe)}`}.
        </p>
      )}

      {d.etat === "brouillon" ? (
        <Finaliser complet={complet} cible={cible} />
      ) : (
        <div className="actions-document">
          <a href={`/document-pdf/${d.id}`} target="_blank" className="bouton-verre">
            <Icone nom="voir" />
            {DOCUMENT.voir}
          </a>
          <Envoyer id={d.id} nom={nom} />
        </div>
      )}

      <div className="fiche-colonnes">
        <div>
          {d.sorte === "devis" && d.etat === "emis" && (
            <Section id="reponse" titre={DOCUMENT.reponse}>
              <p className="text-brume">{DOCUMENT.reponseAide}</p>
              <form action={noterReponse} className="flex flex-wrap justify-end gap-3 md:justify-start">
                {cible}
                <BoutonEnvoi name="reponse" value="refuse" className="bouton-verre">{DOCUMENT.refuse}</BoutonEnvoi>
                <BoutonEnvoi name="reponse" value="accepte" className="bouton-plein">
                  <Icone nom="valide" />
                  {DOCUMENT.accepte}
                </BoutonEnvoi>
              </form>
            </Section>
          )}
          {complet.signature && <Preuve id={d.id} signature={complet.signature} />}
          {d.sorte === "devis" && d.etat === "accepte" && <Facturer complet={complet} cible={cible} />}
          {facture && d.numero && <Paiement complet={complet} cible={cible} />}
          {lies.length > 0 && (
            <Section id="lies" titre={DOCUMENT.lies}>
              <ul className="divide-y divide-white/15">
                {lies.map((l) => (
                  <LigneDocument key={l.id} document={l} avecClient={false} />
                ))}
              </ul>
            </Section>
          )}
        </div>

        <div>
          <Section id="contenu" titre={DOCUMENT.contenu}>
            <ul className="resume-document">
              {contenu.lignes.map((l, i) => (
                <li key={i}>
                  <span>
                    <span className="block font-semibold">{l.nom}{l.quantite !== 1 && ` × ${l.quantite.toLocaleString("fr-FR")}`}</span>
                    {l.detail && <span className="block whitespace-pre-line text-brume">{l.detail}</span>}
                  </span>
                  <span>{euros(montantLigne(l), false)}</span>
                </li>
              ))}
              {sommes.map(([titre, montant]) => (
                <li key={titre} className="text-brume">
                  <span>{titre}</span>
                  <span>{euros(montant, false)}</span>
                </li>
              ))}
              <li className="text-lg font-semibold">
                <span>{PDF.net[d.sorte]}</span>
                <span>{euros(t.net, false)}</span>
              </li>
            </ul>
          </Section>

          <div className="mt-8 flex flex-wrap items-start gap-3">
            {d.etat === "brouillon" && (
              <Confirmer icone="supprimer" bouton={DOCUMENT.supprimer} aide={DOCUMENT.supprimerAide}>
                <form action={jeterBrouillon} className="mt-2">
                  {cible}
                  <BoutonEnvoi className="bouton-verre text-halo">{DOCUMENT.supprimerOui}</BoutonEnvoi>
                </form>
              </Confirmer>
            )}
            {d.sorte === "devis" && d.numero && (
              <form action={refaireDevis}>
                {cible}
                <BoutonEnvoi className="bouton-verre">
                  <Icone nom="copier" />
                  {DOCUMENT.refaire}
                </BoutonEnvoi>
              </form>
            )}
            {d.sorte === "devis" && (d.etat === "accepte" || d.etat === "refuse") && !d.signe && !lies.some((l) => l.sorte === "facture" && l.etat !== "annule") && (
              <form action={noterReponse}>
                {cible}
                <BoutonEnvoi name="reponse" value="emis" className="bouton-verre">
                  <Icone nom="remettre" />
                  {DOCUMENT.reprendre}
                </BoutonEnvoi>
              </form>
            )}
            {annulable && (complet.bloque ? (
              <p className="max-w-[45ch] text-brume">{DOCUMENT.annulerSolde}</p>
            ) : (
              <Confirmer icone="opposition" bouton={DOCUMENT.annuler} aide={DOCUMENT.annulerAide}>
                <form action={annulerFacture} className="mt-2">
                  {cible}
                  <BoutonEnvoi className="bouton-verre text-halo">{DOCUMENT.annulerOui}</BoutonEnvoi>
                </form>
              </Confirmer>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
