import type { CHOIX, Question } from "@/lib/besoins/valeurs";

/** Les 12 questions de Bertrand, mot pour mot, et « temps », ajoutée après l'essai des plombiers. La clé est celle de la réponse enregistrée. */
export const QUESTION: Record<Question, string> = {
  but: "Que doit pouvoir faire un visiteur sur votre site ?",
  existant: "Qu’avez-vous déjà ?",
  frequence: "À quelle fréquence le contenu changera-t-il ?",
  gestion: "Qui fera ces changements ?",
  rdv: "Voulez-vous que vos clients réservent en ligne ?",
  paiement: "Voulez-vous être payé en ligne ?",
  produits: "Combien de produits, et faut-il gérer le stock ou la livraison ?",
  connexion: "Vos clients doivent-ils avoir un espace à eux ?",
  donnees: "Quelles informations garderez-vous sur vos clients ?",
  outils: "Quels outils utilisez-vous chaque jour ?",
  temps: "Qu’est-ce qui vous prend trop de temps aujourd’hui ?",
  budget: "Quel budget avez-vous en tête ?",
  futur: "Dans deux ans, que devra faire votre site de plus ?",
};

const NE_SAIT_PAS = "Je ne sais pas";
export const REPONSE: { [C in keyof typeof CHOIX]: Record<(typeof CHOIX)[C][number], string> } = {
  but: { contact: "Me contacter", rdv: "Prendre rendez-vous", acheter: "Acheter", informer: "S’informer", espace: "Accéder à son espace" },
  existant: { site: "Un site", adresse: "Une adresse de site", email: "Une adresse e-mail pro", reseau: "Une page sur un réseau social", logo: "Un logo", rien: "Rien" },
  frequence: { "presque-jamais": "Presque jamais", "par-an": "Quelques fois par an", "par-mois": "Chaque mois", "par-semaine": "Chaque semaine", "ne-sait-pas": NE_SAIT_PAS },
  gestion: { client: "Moi", associe: "Mon associé", salarie: "Un salarié", prestataire: "Vous, le prestataire", "ne-sait-pas": NE_SAIT_PAS },
  rdv: { non: "Non", "une-personne": "Oui, pour une personne", plusieurs: "Oui, pour plusieurs personnes", "ne-sait-pas": NE_SAIT_PAS },
  paiement: { non: "Non", prestation: "Oui, un acompte ou une prestation", catalogue: "Oui, des produits d’un catalogue", "ne-sait-pas": NE_SAIT_PAS },
  produits: { "1-10": "1 à 10", "11-100": "11 à 100", "plus-100": "Plus de 100" },
  connexion: { non: "Non", commandes: "Oui, seulement pour suivre leurs commandes", dossier: "Oui, pour des documents ou un suivi de dossier", "ne-sait-pas": NE_SAIT_PAS },
  donnees: { aucune: "Aucune", coordonnees: "Coordonnées", documents: "Documents", sante: "Informations de santé", "ne-sait-pas": NE_SAIT_PAS },
  outils: { google: "Google", microsoft: "Microsoft", caisse: "Logiciel de caisse", comptabilite: "Logiciel de comptabilité", papier: "Papier", autre: "Autre" },
  temps: { devis: "Faire les devis", factures: "Faire et suivre les factures", chantiers: "Suivre les chantiers ou les dossiers", demandes: "Répondre aux demandes des clients", rien: "Rien de particulier", "ne-sait-pas": NE_SAIT_PAS },
  creation: { "moins-500": "Moins de 500 €", "500-1000": "500 à 1 000 €", "1000-2000": "1 000 à 2 000 €", "plus-2000": "Plus de 2 000 €", "ne-sait-pas": NE_SAIT_PAS },
  parMois: { "0": "0 €", "10": "Jusqu’à 10 €", "40": "Jusqu’à 40 €", "plus-40": "Plus de 40 €", "ne-sait-pas": NE_SAIT_PAS },
  futur: { rien: "Rien de plus", reserver: "Réserver", vendre: "Vendre", espace: "Espace client", langue: "Autre langue", "ne-sait-pas": NE_SAIT_PAS },
};
