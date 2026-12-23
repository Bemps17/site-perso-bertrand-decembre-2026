import { creneaux } from "@/content/contact";
import type { Rappel } from "./schema";

/** Prévient Bertrand par e-mail, avec Resend. */
export async function envoyerCourriel(demande: Rappel): Promise<void> {
  const { RESEND_API_KEY: cle, DEMANDES_EMAIL: destinataire, DEMANDES_EXPEDITEUR: expediteur } = process.env;
  if (!cle || !destinataire) throw new Error("Resend non configuré");

  const reponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: expediteur || "Site <onboarding@resend.dev>",
      to: destinataire,
      subject: "Quelqu’un veut être rappelé",
      text: [
        `Numéro : ${demande.telephone}`,
        `Moment préféré : ${demande.creneau ? creneaux[demande.creneau] : "pas précisé"}`,
        `Bouton utilisé : ${demande.emplacement}`,
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!reponse.ok) throw new Error(`Resend ${reponse.status}`);
}
