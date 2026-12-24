import { Link } from "@payloadcms/ui";
import type { Payload } from "payload";
import { DOCUMENTS } from "@/content/admin/documents";
import { tousLesClients } from "@/lib/clients/fiches";
import { jourDe } from "@/lib/clients/regles";
import { ONGLETS, bilan, listerDocuments } from "@/lib/documents/documents";
import { euros } from "@/lib/documents/regles";
import { BoutonEnvoi } from "../clients/bouton";
import { Icone } from "../icone";
import { creer } from "./actions";
import { LigneDocument } from "./ligne";

export async function ListeDocuments({ payload, params }: { payload: Payload; params: Record<string, unknown> }) {
  const onglet = ONGLETS.find((o) => o === params.onglet) ?? "en-cours";
  const [documents, { aEncaisser, encaisse }] = await Promise.all([listerDocuments(payload, onglet), bilan(payload)]);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="titre-ecran">{DOCUMENTS.titre}</h1>
        <Link href="/admin/documents/nouveau" className="bouton-plein" prefetch={false}>
          <Icone nom="ajouter" />
          {DOCUMENTS.nouveauDevis}
        </Link>
      </div>
      {(aEncaisser > 0 || encaisse > 0) && (
        <dl className="sommes">
          <div>
            <dt>{DOCUMENTS.aEncaisser}</dt>
            <dd>{euros(aEncaisser, false)}</dd>
          </div>
          <div>
            <dt>{DOCUMENTS.encaisse(jourDe(new Date()).slice(0, 4))}</dt>
            <dd>{euros(encaisse, false)}</dd>
          </div>
        </dl>
      )}
      <nav className="rangee mt-6" aria-label="Trier les documents">
        {ONGLETS.map((o) => (
          <Link key={o} href={`/admin/documents?onglet=${o}`} className="filtre" aria-current={o === onglet ? "page" : undefined} prefetch={false}>{DOCUMENTS.onglets[o]}</Link>
        ))}
      </nav>
      {documents.length === 0 ? (
        <p className="mt-10 max-w-[45ch] text-lg text-brume">{DOCUMENTS.vide[onglet]}</p>
      ) : (
        <ul className="mt-4 divide-y divide-white/15">
          {documents.map((d) => (
            <LigneDocument key={d.id} document={d} />
          ))}
        </ul>
      )}
      <nav className="outils" aria-label="Outils">
        <Link href="/admin/globals/facturation" className="bouton-verre" prefetch={false}>
          <Icone nom="reglages" />
          {DOCUMENTS.reglages}
        </Link>
        <a href="/exporter-recettes" className="bouton-verre" download>
          <Icone nom="exporter" />
          {DOCUMENTS.recettes}
        </a>
      </nav>
    </>
  );
}

/** Un document commence toujours par une fiche : c'est elle qui porte le nom et l'adresse imprimés. */
export async function NouveauDocument({ payload }: { payload: Payload }) {
  const clients = await tousLesClients(payload);
  return (
    <>
      <h1 className="titre-ecran">{DOCUMENTS.nouveauDevis}</h1>
      {clients.length === 0 ? (
        <p className="mt-6 text-lg text-brume">{DOCUMENTS.sansClient}</p>
      ) : (
        <form action={creer} className="mt-6 grid max-w-xl gap-4">
          <div className="champ">
            <label htmlFor="client">{DOCUMENTS.pourQui}</label>
            <select id="client" name="client" required defaultValue="">
              <option value="" disabled>{DOCUMENTS.choisir}</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{[c.nom, c.ville].filter(Boolean).join(", ")}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            <BoutonEnvoi name="sorte" value="facture" className="bouton-verre">{DOCUMENTS.nouvelleFacture}</BoutonEnvoi>
            <BoutonEnvoi name="sorte" value="devis" className="bouton-plein">{DOCUMENTS.nouveauDevis}</BoutonEnvoi>
          </div>
        </form>
      )}
      <Link href="/admin/clients/nouveau" className="lien-fort mt-6 inline-flex" prefetch={false}>{DOCUMENTS.nouveauClient}</Link>
    </>
  );
}
