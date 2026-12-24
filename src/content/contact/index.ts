import type { Creneau } from "@/lib/contact/valeurs";

export const contact = {
  bouton: "Être rappelé",
  whatsapp: "WhatsApp",
  messageWhatsapp: "Bonjour Bertrand, j’ai un projet et j’aimerais vous en parler.",
  confidentialite: "Ce que je fais de vos données",
  nouvelOnglet: " (nouvel onglet)",
} as const;

export const rappel = {
  titre: "Je vous rappelle",
  telephone: "Votre numéro",
  usage: "Il me sert seulement à vous rappeler.",
  creneau: "Un moment préféré ? (facultatif)",
  envoyer: "Rappelez-moi",
  envoi: "Envoi…",
  fermer: "Fermer",
  confirmation: "C’est noté",
  confirmationTexte: "Je vous rappelle sous 24 heures au",
} as const;

export const creneaux: Record<Creneau, string> = {
  matin: "Matin",
  midi: "Midi",
  soir: "Soir",
};

export const erreursRappel = {
  saisie: "Ce numéro semble incomplet. Exemple : 06 12 34 56 78",
  limite: "Vous avez déjà envoyé plusieurs demandes. Réessayez dans une heure.",
  echec: "La demande n’est pas partie. Votre numéro est toujours là : réessayez dans un instant.",
  secours: "Ou écrivez-moi sur WhatsApp",
} as const;
