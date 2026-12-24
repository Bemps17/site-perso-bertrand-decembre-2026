import { creneaux } from "@/content/contact";
import { echeances, lignesPrecisions, typesProjet } from "@/content/devis";
import { precisionsDe } from "./precisions";
import type { Devis, Rappel } from "./schema";

export const courrielRappel = (demande: Rappel) =>
  envoyerCourriel("Quelqu’un veut être rappelé", [
    `Numéro : ${demande.telephone}`,
    `Moment préféré : ${demande.creneau ? creneaux[demande.creneau] : "pas précisé"}`,
    `Bouton utilisé : ${demande.emplacement}`,
  ]);

export const courrielDevis = (demande: Devis) =>
  envoyerCourriel("Nouvelle demande de devis", [
    `Nom : ${demande.nom}`,
    `Téléphone : ${demande.telephone ?? "pas donné"}`,
    `E-mail : ${demande.email ?? "pas donné"}`,
    `Projet : ${typesProjet[demande.typeProjet]}`,
    `Échéance : ${demande.echeance ? echeances[demande.echeance] : "pas précisée"}`,
    ...lignesPrecisions(precisionsDe(demande)),
    "",
    demande.besoin,
  ]);

/** Prévient Bertrand par e-mail, avec Resend. */
async function envoyerCourriel(sujet: string, lignes: string[]): Promise<void> {
  const { RESEND_API_KEY: cle, DEMANDES_EMAIL: destinataire, DEMANDES_EXPEDITEUR: expediteur } = process.env;
  if (!cle || !destinataire) throw new Error("Resend non configuré");

  const reponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: expediteur || "Site <onboarding@resend.dev>",
      to: destinataire,
      subject: sujet,
      text: lignes.join("\n"),
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!reponse.ok) throw new Error(`Resend ${reponse.status}`);
}
