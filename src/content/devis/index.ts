import type { NomIcone } from "@/components/ui/icone";
import type { Echeance, TypeProjet } from "@/lib/contact/valeurs";

export const devis = {
  titre: "Demander un devis",
  description: "Demandez un devis gratuit pour un site web ou une appli sur mesure, à La Rochelle ou à distance.",
  texte: "Trois questions, puis je reviens vers vous. C’est gratuit et sans engagement.",
  etape: (n: number) => `Étape ${n} sur 3`,
  etapes: ["Quel est votre besoin ?", "Racontez-moi en deux mots", "Comment vous répondre ?"],
  besoin: "Votre activité, et ce qui vous manque aujourd’hui",
  exemple: "Exemple : je suis menuisier, mon site date de 2015 et on ne me trouve pas sur téléphone.",
  echeance: "Pour quand ? (facultatif)",
  nom: "Votre nom",
  telephone: "Votre téléphone",
  email: "Votre e-mail",
  unSeul: "Un seul des deux suffit. Ils me servent seulement à vous répondre.",
  suivant: "Continuer",
  precedent: "Revenir",
  envoyer: "Envoyer ma demande",
  envoi: "Envoi…",
  confirmation: "Bien reçu",
  confirmationTexte: "Je lis votre demande et je reviens vers vous pour en parler. Le devis vient ensuite, écrit et détaillé.",
  retour: "Voir mes réalisations",
} as const;

export const iconesProjet: Record<TypeProjet, NomIcone> = { site: "site", refonte: "refonte", appli: "appli", autre: "autre" };

export const iconesEcheance: Record<Echeance, NomIcone> = { vite: "vite", trimestre: "trimestre", libre: "tranquille" };

export const typesProjet: Record<TypeProjet, string> = {
  site: "Un nouveau site",
  refonte: "Refaire mon site",
  appli: "Une appli sur mesure",
  autre: "Autre chose",
};

export const echeances: Record<Echeance, string> = {
  vite: "Dès que possible",
  trimestre: "D’ici trois mois",
  libre: "Rien ne presse",
};

export const erreursDevis = {
  typeProjet: "Choisissez une réponse pour continuer.",
  besoin: "Écrivez au moins quelques mots, pour que je comprenne votre besoin.",
  nom: "Il me manque votre nom.",
  reponse: "Il me faut un téléphone ou un e-mail pour vous répondre.",
  telephone: "Ce numéro semble incomplet. Exemple : 06 12 34 56 78",
  email: "Cette adresse semble incomplète. Exemple : prenom@exemple.fr",
  limite: "Vous avez déjà envoyé plusieurs demandes. Réessayez dans une heure.",
  echec: "La demande n’est pas partie. Vos réponses sont toujours là : réessayez dans un instant.",
} as const;
