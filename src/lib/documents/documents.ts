import "server-only";
import { createHash } from "node:crypto";
import type { PostgresAdapter } from "@payloadcms/db-postgres";
import type { Payload } from "payload";
import { ETAPE } from "@/content/admin/clients";
import { DOCUMENTS, PART, SORTE, TRACE, prestationsPour, type Prestation } from "@/content/admin/documents";
import { changerEtape, fixerSuite, tracer } from "@/lib/clients/fiches";
import { aMidi, echeanceDans, jourDe } from "@/lib/clients/regles";
import { ETAPES } from "@/lib/clients/valeurs";
import { derniereDemandeDeDevis } from "@/lib/contact/demandes";
import {
  euros, limite, manques, mentions, numeroter, totaux,
  type Contenu, type Destinataire, type Entreprise, type Etat, type Fige, type Ligne, type Moyen, type Part, type Saisie, type Sorte,
} from "./regles";

export type Document = {
  id: number;
  client: number;
  nomClient: string;
  sorte: Sorte;
  part: Part;
  etat: Etat;
  numero: string | null;
  source: number | null;
  contenu: Contenu;
  fige: Fige | null;
  net: number;
  emisLe: Date | null;
  limiteLe: Date | null;
  payeLe: Date | null;
  moyen: Moyen | null;
  /** Signé en ligne par le client, dans son espace. */
  signe: boolean;
};

export type Requete = { query: <T>(sql: string, valeurs?: unknown[]) => Promise<{ rows: T[] }> };
const base = (payload: Payload) => (payload.db as unknown as PostgresAdapter).pool;

const COLONNES = `d.id, d.client_id as client, c.nom as "nomClient", d.sorte, d.part, d.etat, d.numero, d.source_id as source, d.contenu, d.fige,
  d.net::float8 as net, d.emis_le as "emisLe", d.limite_le as "limiteLe", d.paye_le as "payeLe", d.moyen,
  exists (select 1 from cms.signatures s where s.document_id = d.id) as signe`;
const DEPUIS = "from cms.documents d join cms.clients c on c.id = d.client_id";

/** Un brouillon n'a pas encore de montant arrêté : il se calcule à la lecture. */
const completer = (d: Document): Document => (d.numero ? d : { ...d, net: totaux(d.contenu).net });

async function chercher(q: Requete, suite: string, valeurs: unknown[] = []): Promise<Document[]> {
  return (await q.query<Document>(`select ${COLONNES} ${DEPUIS} ${suite}`, valeurs)).rows.map(completer);
}

async function transaction<T>(payload: Payload, travail: (q: Requete) => Promise<T>): Promise<T> {
  const lien = await base(payload).connect();
  try {
    await lien.query("begin");
    const resultat = await travail(lien as Requete);
    await lien.query("commit");
    return resultat;
  } catch (erreur) {
    await lien.query("rollback");
    throw erreur;
  } finally {
    lien.release();
  }
}

export type Reglages = { emetteur: Entreprise; prestations: Prestation[]; acompte: number; validite: number; paiement: number };

export async function lireReglages(payload: Payload): Promise<Reglages> {
  const r = await payload.findGlobal({ slug: "facturation", depth: 0 });
  const mot = (v: string | null | undefined) => v?.trim() ?? "";
  return {
    emetteur: {
      nom: mot(r.nom),
      siret: mot(r.siret).replace(/\s/g, ""),
      enCours: Boolean(r.enCours) && !mot(r.siret),
      adresse: mot(r.adresse),
      codePostal: mot(r.codePostal),
      ville: mot(r.ville),
      email: mot(r.email),
      telephone: mot(r.telephone),
      iban: mot(r.iban),
      bic: mot(r.bic),
      autresMentions: mot(r.autresMentions),
    },
    prestations: (r.prestations ?? []).map(({ nom, detail, prix, groupe }) => ({ nom, detail, prix, groupe })),
    acompte: r.acompte,
    validite: r.validite,
    paiement: r.paiement,
  };
}

async function destinataire(q: Requete, client: number): Promise<Destinataire> {
  const { rows } = await q.query<Destinataire>(
    `select nom, coalesce(interlocuteur, '') as interlocuteur, coalesce(adresse, '') as adresse, coalesce(code_postal, '') as "codePostal",
      coalesce(ville, '') as ville, coalesce(siret, '') as siret, coalesce(email, '') as email from cms.clients where id = $1`,
    [client],
  );
  if (!rows[0]) throw new Error("Client introuvable");
  return rows[0];
}

export const ONGLETS = ["en-cours", "devis", "factures"] as const;
export type Onglet = (typeof ONGLETS)[number];
const FILTRES: Record<Onglet, string> = {
  "en-cours": "d.etat in ('brouillon', 'emis') and d.sorte <> 'avoir'",
  devis: "d.sorte = 'devis'",
  factures: "d.sorte <> 'devis'",
};
const EN_RETARD = "d.sorte = 'facture' and d.etat = 'emis' and (d.limite_le at time zone 'Europe/Paris')::date < (now() at time zone 'Europe/Paris')::date";

export const listerDocuments = (payload: Payload, onglet: Onglet) =>
  chercher(base(payload), `where ${FILTRES[onglet]} order by d.etat = 'brouillon' desc, d.emis_le desc nulls last, d.id desc limit 200`);

export const documentsDuClient = (payload: Payload, client: number) => chercher(base(payload), "where d.client_id = $1 order by d.id desc", [client]);

export type Bilan = { enRetard: number; aEncaisser: number; encaisse: number };

export async function bilan(payload: Payload): Promise<Bilan> {
  const { rows } = await base(payload).query<Bilan>(
    `select count(*) filter (where ${EN_RETARD})::int as "enRetard",
      coalesce(sum(d.net) filter (where d.sorte = 'facture' and d.etat = 'emis'), 0)::float8 as "aEncaisser",
      coalesce(sum(d.net) filter (where d.etat = 'paye' and to_char(d.paye_le at time zone 'Europe/Paris', 'YYYY') = $1), 0)::float8 as encaisse
    from cms.documents d`,
    [jourDe(new Date()).slice(0, 4)],
  );
  return rows[0]!;
}

/** Livre des recettes, tenu dans l'ordre des paiements comme l'administration le demande. */
export const recettes = (payload: Payload) => chercher(base(payload), "where d.paye_le is not null order by d.paye_le, d.numero");

export type Signature = { nom: string; email: string; accord: string; signeLe: Date; ip: string; navigateur: string; accesOuvertLe: Date; pdfEmpreinte: string };
export type Complet = { document: Document; lies: Document[]; client: Destinataire; reglages: Reglages; bloque: boolean; signature: Signature | null };

export async function lireDocument(payload: Payload, id: number): Promise<Complet | null> {
  const q = base(payload);
  const [document] = await chercher(q, "where d.id = $1", [id]);
  if (!document) return null;
  const [lies, client, reglages, signature] = await Promise.all([
    chercher(q, "where d.id <> $1 and (d.source_id = $1 or d.id = $2) order by d.id", [id, document.source]),
    destinataire(q, document.client),
    lireReglages(payload),
    lireSignature(q, document),
  ]);
  // Les autres factures du même devis ne sont pas « liées », mais l'une d'elles peut empêcher l'annulation.
  const soeurs = document.sorte === "facture" && document.source ? await facturesDe(q, document.source) : [];
  return { document, lies, client, reglages, bloque: soldeQuiBloque(document, soeurs) !== undefined, signature };
}

async function lireSignature(q: Requete, d: Document): Promise<Signature | null> {
  if (!d.signe) return null;
  const { rows } = await q.query<Signature>(
    `select nom, email, accord, signe_le as "signeLe", ip, navigateur, acces_ouvert_le as "accesOuvertLe", pdf_empreinte as "pdfEmpreinte" from cms.signatures where document_id = $1`,
    [d.id],
  );
  return rows[0] ?? null;
}

const VIDE: Contenu = { titre: "", lignes: [], remise: { sorte: "euros", valeur: 0 }, acompte: 0, jours: 30, delai: "", realiseLe: "", commande: "", notes: "", deductions: [] };

async function inserer(q: Requete, client: number, sorte: Sorte, part: Part, contenu: Contenu, source: number | null): Promise<number> {
  const { rows } = await q.query<{ id: number }>("insert into cms.documents (client_id, sorte, part, contenu, source_id) values ($1, $2, $3, $4, $5) returning id", [client, sorte, part, JSON.stringify(contenu), source]);
  return rows[0]!.id;
}

/** Le premier devis qui suit une demande du site part de ce que le client a coché. Les suivants partent de zéro. */
async function lignesDemandees(payload: Payload, client: number, prix: Prestation[]): Promise<Ligne[]> {
  const demande = await derniereDemandeDeDevis(payload, client);
  if (!demande) return [];
  const { rows } = await base(payload).query("select 1 from cms.documents where client_id = $1 and sorte = 'devis' and created_at > $2 limit 1", [client, demande.cree_le]);
  if (rows.length > 0) return [];
  return prestationsPour(demande.type_projet, demande.precisions, prix).map((p) => ({ nom: p.nom, detail: p.detail ?? "", quantite: 1, prix: Math.round(p.prix * 100) }));
}

export async function commencer(payload: Payload, client: number, sorte: "devis" | "facture"): Promise<number> {
  const { acompte, validite, paiement, prestations } = await lireReglages(payload);
  const contenu = sorte === "devis" ? { ...VIDE, lignes: await lignesDemandees(payload, client, prestations), acompte, jours: validite } : { ...VIDE, jours: paiement, realiseLe: jourDe(new Date()) };
  return inserer(base(payload), client, sorte, "tout", contenu, null);
}

/** Faux si le document a été finalisé entre-temps, dans un autre onglet par exemple. */
export async function enregistrer(payload: Payload, id: number, saisie: Saisie): Promise<boolean> {
  const { rows } = await base(payload).query("update cms.documents set contenu = contenu || $2::jsonb, updated_at = now() where id = $1 and etat = 'brouillon' returning id", [id, JSON.stringify(saisie)]);
  return rows.length > 0;
}

export async function supprimerBrouillon(payload: Payload, id: number): Promise<void> {
  await base(payload).query("delete from cms.documents where id = $1 and etat = 'brouillon'", [id]);
}

/** Les factures d'un devis qui comptent encore. Une facture annulée par un avoir n'en fait plus partie. */
const facturesDe = (q: Requete, devis: number) => chercher(q, "where d.source_id = $1 and d.sorte = 'facture' and d.etat <> 'annule' order by d.id", [devis]);
const deductions = (factures: Document[]) => factures.filter((f) => f.part === "acompte" && f.numero).map((f) => ({ numero: f.numero!, montant: f.net }));

/** Un seul geste à la fois par devis : deux onglets ne doivent pas facturer deux fois. */
const verrouiller = (q: Requete, id: number) => q.query("select id from cms.documents where id = $1 for update", [id]);

export const nomDocument = (d: Pick<Document, "sorte" | "part" | "numero">) => `${d.sorte === "facture" ? PART[d.part] : SORTE[d.sorte]} ${d.numero ?? `(${DOCUMENTS.brouillonDe.toLowerCase()})`}`;

/** Donne son numéro à un brouillon et arrête son contenu. À appeler dans une transaction. */
async function numeroterEtFiger(q: Requete, d: Document, emetteur: Entreprise): Promise<Document> {
  const client = await destinataire(q, d.client);
  const manque = manques(d.sorte, d.part, d.contenu, emetteur, client);
  if (manque.length > 0) throw new Error(`Document incomplet : ${manque.join(", ")}`);
  const source = d.sorte === "avoir" ? (await chercher(q, "where d.id = $1", [d.source]))[0] : undefined;
  const fige: Fige = {
    emetteur,
    destinataire: client,
    mentions: mentions(d.sorte, emetteur),
    reference: source?.numero ? { numero: source.numero, le: jourDe(source.emisLe!) } : null,
  };
  const maintenant = new Date();
  const annee = jourDe(maintenant).slice(0, 4);
  const { rows } = await q.query<{ valeur: number }>(
    "insert into cms.compteurs as c (cle, valeur) values ($1, 1) on conflict (cle) do update set valeur = c.valeur + 1 returning valeur",
    [`${d.sorte}-${annee}`],
  );
  const numero = numeroter(d.sorte, annee, rows[0]!.valeur);
  const { net } = totaux(d.contenu);
  const fin = d.sorte === "avoir" ? null : limite(maintenant, d.contenu.jours);
  const empreinte = createHash("sha256").update(JSON.stringify([numero, maintenant.toISOString(), d.contenu, fige, net])).digest("hex");
  await q.query(
    "update cms.documents set etat = 'emis', numero = $2, contenu = $3, fige = $4, net = $5, empreinte = $6, emis_le = $7, limite_le = $8, updated_at = now() where id = $1",
    [d.id, numero, JSON.stringify(d.contenu), JSON.stringify(fige), net, empreinte, maintenant, fin],
  );
  return { ...d, etat: "emis", numero, fige, net, emisLe: maintenant, limiteLe: fin };
}

export async function finaliser(payload: Payload, id: number): Promise<void> {
  const { emetteur } = await lireReglages(payload);
  const fini = await transaction(payload, async (q) => {
    const [vu] = await chercher(q, "where d.id = $1", [id]);
    if (vu?.source) await verrouiller(q, vu.source);
    await verrouiller(q, id);
    const [d] = await chercher(q, "where d.id = $1", [id]);
    if (!d || d.etat !== "brouillon") return null;
    if (d.part === "solde" && d.source) d.contenu.deductions = deductions(await facturesDe(q, d.source));
    const emis = await numeroterEtFiger(q, d, emetteur);
    // Une nouvelle version remplace l'ancienne, si le client n'y a pas encore répondu.
    if (d.sorte === "devis" && d.source) await q.query("update cms.documents set etat = 'annule', updated_at = now() where id = $1 and etat = 'emis'", [d.source]);
    return emis;
  });
  if (!fini) return;
  await tracer(payload, fini.client, TRACE.emis(nomDocument(fini), euros(fini.net, false)));
  if (fini.sorte !== "devis") return;
  const { etape } = await payload.findByID({ collection: "clients", id: fini.client, depth: 0 });
  if (ETAPES.indexOf(etape) < ETAPES.indexOf("devis")) await changerEtape(payload, fini.client, "devis", ETAPE.devis);
  await fixerSuite(payload, fini.client, { action: TRACE.relance(nomDocument(fini)), actionLe: echeanceDans("semaine") });
}

type Preuve = (q: Requete, devis: Document) => Promise<boolean>;

/** `prouver` garde la signature en ligne dans la même transaction : pas de devis accepté sans sa preuve, ni l'inverse. */
export async function repondre(payload: Payload, id: number, reponse: "accepte" | "refuse" | "emis", prouver?: Preuve): Promise<boolean> {
  const d = await transaction(payload, async (q) => {
    await verrouiller(q, id);
    const [devis] = await chercher(q, "where d.id = $1 and d.sorte = 'devis' and d.etat in ('emis', 'accepte', 'refuse')", [id]);
    // Une signature ne se défait pas : il faut une nouvelle version du devis.
    if (!devis || devis.signe || devis.etat === reponse || (await facturesDe(q, id)).length > 0) return null;
    if (prouver && !(await prouver(q, devis))) return null;
    await q.query("update cms.documents set etat = $2, repondu_le = $3, updated_at = now() where id = $1", [id, reponse, reponse === "emis" ? null : new Date()]);
    return devis;
  });
  if (!d || reponse === "emis") return d !== null;
  await tracer(payload, d.client, (prouver ? TRACE.signe : TRACE[reponse])(nomDocument(d)));
  if (reponse === "accepte") await changerEtape(payload, d.client, "gagne", ETAPE.gagne);
  else await fixerSuite(payload, d.client, { action: null, actionLe: null });
  // Signé en ligne, sans que Bertrand soit là : son tableau de bord le lui dit.
  if (prouver) await fixerSuite(payload, d.client, { action: TRACE.facturer(nomDocument(d)), actionLe: echeanceDans("aujourd-hui") });
  return true;
}

/** Repart d'un devis déjà envoyé, sans toucher à l'original. */
export async function refaire(payload: Payload, id: number): Promise<number> {
  return transaction(payload, async (q) => {
    await verrouiller(q, id);
    const [d] = await chercher(q, "where d.id = $1 and d.sorte = 'devis' and d.numero is not null", [id]);
    if (!d) throw new Error("Devis introuvable");
    const [deja] = await chercher(q, "where d.source_id = $1 and d.sorte = 'devis' and d.etat = 'brouillon'", [id]);
    return deja?.id ?? inserer(q, d.client, "devis", "tout", d.contenu, id);
  });
}

export type Reste = { enCours: Document | null; acompte: number; total: number; reste: number; fini: boolean };

/** Ce qu'il reste à facturer sur un devis accepté. */
export function resteAFacturer(devis: Document, lies: Document[]): Reste {
  const factures = lies.filter((f) => f.sorte === "facture" && f.source === devis.id && f.etat !== "annule");
  const { acompte, total } = totaux(devis.contenu);
  const deja = factures.filter((f) => f.part === "acompte" && f.numero).reduce((s, f) => s + f.net, 0);
  return {
    enCours: factures.find((f) => f.etat === "brouillon") ?? null,
    acompte: factures.some((f) => f.part === "acompte") || acompte === total ? 0 : acompte,
    total,
    reste: total - deja,
    fini: factures.some((f) => f.part !== "acompte" && f.numero !== null) || total - deja <= 0,
  };
}

/** Un devis accepté devient une facture : l'acompte, puis le reste, ou tout d'un coup. */
export async function facturer(payload: Payload, id: number, quoi: "acompte" | "reste"): Promise<number> {
  const { paiement } = await lireReglages(payload);
  return transaction(payload, async (q) => {
    await verrouiller(q, id);
    const [devis] = await chercher(q, "where d.id = $1 and d.sorte = 'devis' and d.etat = 'accepte'", [id]);
    if (!devis) throw new Error("Ce devis n’est pas accepté");
    const factures = await facturesDe(q, id);
    const { enCours, acompte, fini } = resteAFacturer(devis, factures);
    if (enCours) return enCours.id;
    if (fini || (quoi === "acompte" && acompte === 0)) throw new Error("Déjà facturé");
    const commun = { ...VIDE, titre: devis.contenu.titre, commande: devis.contenu.commande, jours: paiement };
    if (quoi === "acompte") {
      const ligne: Ligne = { nom: `Acompte de ${devis.contenu.acompte} % sur le devis ${devis.numero}`, detail: "", quantite: 1, prix: acompte };
      return inserer(q, devis.client, "facture", "acompte", { ...commun, lignes: [ligne] }, id);
    }
    const deduits = deductions(factures);
    const contenu = { ...commun, lignes: devis.contenu.lignes, remise: devis.contenu.remise, realiseLe: jourDe(new Date()), deductions: deduits };
    return inserer(q, devis.client, "facture", deduits.length > 0 ? "solde" : "tout", contenu, id);
  });
}

export async function payer(payload: Payload, id: number, paiement: { jour: string; moyen: Moyen } | null): Promise<void> {
  const { rows } = await base(payload).query<{ id: number }>(
    "update cms.documents set etat = $2, paye_le = $3, moyen = $4, updated_at = now() where id = $1 and sorte = 'facture' and etat = $5 returning id",
    [id, paiement ? "paye" : "emis", paiement ? aMidi(paiement.jour) : null, paiement?.moyen ?? null, paiement ? "emis" : "paye"],
  );
  if (!paiement || !rows[0]) return;
  const [d] = await chercher(base(payload), "where d.id = $1", [id]);
  await tracer(payload, d!.client, TRACE.paye(nomDocument(d!), euros(d!.net, false)));
}

/** Un acompte déjà retiré d'une facture de solde ne peut pas être annulé seul : le solde deviendrait faux. */
export const soldeQuiBloque = (facture: Document, soeurs: Document[]) =>
  facture.part === "acompte" ? soeurs.find((f) => f.part === "solde" && f.numero && f.etat !== "annule" && f.contenu.deductions.some((x) => x.numero === facture.numero)) : undefined;

export async function annulerParAvoir(payload: Payload, id: number): Promise<number> {
  const { emetteur } = await lireReglages(payload);
  const avoir = await transaction(payload, async (q) => {
    const [vue] = await chercher(q, "where d.id = $1", [id]);
    if (vue?.source) await verrouiller(q, vue.source);
    await verrouiller(q, id);
    const [facture] = await chercher(q, "where d.id = $1 and d.sorte = 'facture' and d.etat in ('emis', 'paye')", [id]);
    if (!facture) throw new Error("Facture introuvable");
    if (facture.source && soldeQuiBloque(facture, await facturesDe(q, facture.source))) throw new Error("Le solde tient compte de cet acompte");
    const nouveau = await inserer(q, facture.client, "avoir", facture.part, facture.contenu, id);
    const [brouillon] = await chercher(q, "where d.id = $1", [nouveau]);
    const emis = await numeroterEtFiger(q, brouillon!, emetteur);
    await q.query("update cms.documents set etat = 'annule', updated_at = now() where id = $1", [id]);
    return emis;
  });
  await tracer(payload, avoir.client, TRACE.emis(nomDocument(avoir), euros(avoir.net, false)));
  return avoir.id;
}
