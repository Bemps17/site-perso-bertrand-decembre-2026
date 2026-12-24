import type { NomIcone } from "@/components/ui/icone";
import type { Precisions } from "@/lib/contact/precisions";
import type { Budget, Echeance, Fonction, Taille, TypeProjet } from "@/lib/contact/valeurs";

export const devis = {
  titre: "Demander un devis",
  description: "Demandez un devis gratuit pour un site web, une appli, un logo, des photos ou une formation, à La Rochelle ou à distance.",
  texte: "Quelques questions, puis je reviens vers vous. C’est gratuit et sans engagement.",
  etape: (n: number, total: number) => `Étape ${n} sur ${total}`,
  etapes: {
    projet: "Quel est votre besoin ?",
    precisions: "Que doit-il y avoir dedans ?",
    besoin: "Racontez-moi en deux mots",
    reponse: "Comment vous répondre ?",
  },
  facultatif: "Cochez ce que vous savez déjà. Sinon, continuez : on verra ensemble.",
  taille: "Quelle taille ?",
  fonctions: "Ce qu’il vous faut",
  siteActuel: "L’adresse de votre site actuel (facultatif)",
  siteActuelExemple: "www.exemple.fr",
  budget: "Votre budget (facultatif)",
  entreprise: "Votre entreprise ou association (facultatif)",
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

export const iconesProjet: Record<TypeProjet, NomIcone> = { site: "site", refonte: "refonte", appli: "appli", identite: "identite", contenu: "photo", formation: "formation", autre: "autre" };

export const iconesEcheance: Record<Echeance, NomIcone> = { vite: "vite", trimestre: "trimestre", libre: "tranquille" };

export const typesProjet: Record<TypeProjet, string> = {
  site: "Un nouveau site",
  refonte: "Refaire mon site",
  appli: "Une appli sur mesure",
  identite: "Un logo, une identité visuelle",
  contenu: "Des photos, des vidéos, vos réseaux",
  formation: "Une formation",
  autre: "Autre chose",
};

export const echeances: Record<Echeance, string> = {
  vite: "Dès que possible",
  trimestre: "D’ici trois mois",
  libre: "Rien ne presse",
};

export const tailles: Record<Taille, string> = {
  "une-page": "Une seule page",
  plusieurs: "Plusieurs pages",
  "a-voir": "Je ne sais pas",
};

export const fonctions: Record<Fonction, string> = {
  google: "Être trouvé sur Google près de chez moi",
  "rendez-vous": "Prendre rendez-vous",
  devis: "Recevoir des demandes de devis",
  blog: "Publier des actualités",
  "espace-client": "Donner un accès privé à mes clients",
  installable: "S’installer sur le téléphone",
  clients: "Suivre mes clients",
  chantiers: "Gérer mes chantiers",
  heures: "Noter les heures de l’équipe",
  "temps-reel": "Suivre l’avancement en direct",
  logo: "Un logo",
  charte: "Une charte graphique",
  enseigne: "Une enseigne, une vitrine",
  imprimes: "Des cartes, des flyers, des affiches",
  photos: "Des photos",
  videos: "Des vidéos",
  reseaux: "De l’aide pour vos réseaux sociaux",
  ia: "Me servir de l’IA",
  automatiser: "Automatiser des tâches",
  publier: "Publier sur les réseaux sociaux",
  referencement: "Améliorer ma place sur Google",
};

export const budgets: Record<Budget, string> = {
  "moins-1000": "Moins de 1\u202f000\u00a0€",
  "1000-3000": "1\u202f000 à 3\u202f000\u00a0€",
  "3000-6000": "3\u202f000 à 6\u202f000\u00a0€",
  "plus-6000": "Plus de 6\u202f000\u00a0€",
};

/** Les réponses facultatives, pour Bertrand : une ligne chacune, rien pour ce qui manque. */
export const lignesPrecisions = (p: Precisions): string[] =>
  [
    p.entreprise && `Entreprise : ${p.entreprise}`,
    p.taille && `Taille : ${tailles[p.taille].toLowerCase()}`,
    p.fonctions && `Souhaite : ${p.fonctions.map((f) => fonctions[f].toLowerCase().replace("google", "Google")).join(", ")}`,
    p.siteActuel && `Site actuel : ${p.siteActuel}`,
    p.budget && `Budget : ${budgets[p.budget].toLowerCase()}`,
  ].filter((l) => typeof l === "string" && l !== "") as string[];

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
