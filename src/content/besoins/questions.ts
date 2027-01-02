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
  but: { contact: "Me contacter", rdv: "Prendre rendez-vous", acheter: "Acheter", informer: "S’informer", espace: "Accéder à son espace", outil: "Je cherche plutôt un outil ou une appli pour mon travail" },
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

/** Le lien « Un exemple ? » : une aide courte, sans mot technique. */
export const EXEMPLE: Record<Question, string> = {
  but: "Un restaurant : s’informer (la carte, les horaires) et me contacter. Une coiffeuse : prendre rendez-vous. Un plombier : un outil pour faire ses devis plus vite.",
  existant: "L’adresse de site, c’est ce que l’on tape pour vous trouver, par exemple mon-entreprise.fr. L’adresse e-mail pro se termine par ce même nom.",
  frequence: "Les textes peuvent rester les mêmes toute l’année et les photos changer chaque mois. Dans ce cas, cochez les deux.",
  gestion: "Si vous êtes plusieurs à vouloir ajouter des photos, cochez chaque personne.",
  rdv: "Pour une personne : un seul agenda. Pour plusieurs personnes : chacune a le sien, et le client choisit avec qui.",
  paiement: "Un acompte : le client paie une partie pour confirmer. Un catalogue : il choisit des produits et paie son panier.",
  produits: "Une robe en trois tailles compte pour un seul produit.",
  connexion: "Un dossier : le client retrouve ses documents, ou voit où en est son chantier.",
  donnees: "Coordonnées : un nom, un téléphone. Documents : un plan, une photo, un contrat. N’écrivez ici aucune information sur un client.",
  outils: "Un cahier compte aussi. Si vous utilisez un logiciel, son nom nous aidera.",
  temps: "Recopier les mêmes informations à plusieurs endroits, chercher un papier, relancer un paiement.",
  budget: "Une idée suffit, même large. Par mois, c’est ce que vous paierez une fois le site en ligne.",
  futur: "Ce n’est pas un engagement. Cela évite de construire quelque chose qu’il faudrait refaire.",
};

export const QUESTIONNAIRE = {
  rang: (n: number, total: number) => `Question ${n} sur ${total}`,
  plusieurs: "Plusieurs réponses possibles.",
  exemple: "Un exemple ?",
  precisions: { outils: "Lesquels ?", temps: "Autre chose ?", futur: "Avec vos mots" },
  creation: "Pour la création",
  parMois: "Par mois, ensuite",
  aGerer: "À gérer aussi",
  stock: "Le stock",
  livraison: "La livraison",
  retour: "Retour",
  continuer: "Continuer",
  enregistre: "Réponses enregistrées",
  enCours: "Enregistrement…",
  rate: "Vos dernières réponses ne sont pas enregistrées. Vérifiez la connexion, puis réessayez.",
  reessayer: "Réessayer",
  libreLien: "Votre besoin n’est pas dans la liste ? Expliquez-le",
  libreTitre: "Expliquez votre besoin avec vos mots",
  libreAide: "Ce que vous voulez faire, pour qui, et comment vous faites aujourd’hui. Quelques phrases suffisent.",
  libreNom: "Votre besoin",
  libreRetour: "Revenir aux questions",
} as const;
