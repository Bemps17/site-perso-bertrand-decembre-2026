import "server-only";
import { createHash } from "node:crypto";
import type { Payload } from "payload";
import { SIGNER } from "@/content/espace";
import { documentsDuClient, lireDocument, repondre, type Complet, type Document } from "@/lib/documents/documents";
import { dessiner } from "@/lib/documents/pdf";
import { depassee, euros } from "@/lib/documents/regles";
import type { Session } from "./acces";
import { base } from "./base";

/** Un client voit ses documents finalisés. Un devis remplacé par une nouvelle version disparaît, sauf s'il l'a signé. */
export const visible = (d: Document) => d.numero !== null && !(d.sorte === "devis" && d.etat === "annule" && !d.signe);
export const aSigner = (d: Document) => d.sorte === "devis" && d.etat === "emis" && !depassee(d.limiteLe);

export const documentsVisibles = async (payload: Payload, client: number) => (await documentsDuClient(payload, client)).filter(visible);

/** Le document, seulement s'il est à ce client. */
export async function lireSonDocument(payload: Payload, client: number, id: string): Promise<Complet | null> {
  const complet = /^\d{1,9}$/.test(id) ? await lireDocument(payload, Number(id)) : null;
  return complet && complet.document.client === client && visible(complet.document) ? complet : null;
}

/** Ce que le client accepte, mot pour mot. L'écran l'affiche, la preuve le garde. */
export const texteAccord = (d: Document) => SIGNER.accord(d.numero!, euros(d.net, false));

/**
 * Signature électronique simple : le compte du client, son geste, la date, et le PDF exact qu'il avait sous les yeux.
 * Règles et limites dans docs/FACTURATION.md.
 */
export async function signer(payload: Payload, session: Session, id: number, nom: string, origine: { ip: string; navigateur: string }): Promise<boolean> {
  const complet = await lireSonDocument(payload, session.client, String(id));
  if (!complet || !aSigner(complet.document)) return false;
  const pdf = await dessiner(complet);
  return repondre(payload, id, "accepte", async (q, devis) => {
    if (devis.client !== session.client || !aSigner(devis)) return false;
    await q.query(
      `insert into cms.signatures (document_id, nom, email, accord, ip, navigateur, acces_ouvert_le, connecte_le, empreinte, pdf, pdf_empreinte)
       select id, $2, $3, $4, $5, $6, $7, $8, empreinte, $9, $10 from cms.documents where id = $1`,
      [id, nom, session.email, texteAccord(devis), origine.ip, origine.navigateur, session.ouvertLe, session.connecteLe, pdf, createHash("sha256").update(pdf).digest("hex")],
    );
    return true;
  });
}

/** Le PDF gardé au moment de la signature, sans le nom du signataire. */
export async function pdfSigne(payload: Payload, id: number): Promise<Buffer | null> {
  const { rows } = await base(payload).query<{ pdf: Buffer }>("select pdf from cms.signatures where document_id = $1", [id]);
  return rows[0]?.pdf ?? null;
}
