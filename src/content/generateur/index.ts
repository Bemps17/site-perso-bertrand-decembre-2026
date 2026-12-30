import type { NomIcone } from "@/components/ui/icone";

export const BESOINS = ["rendez-vous", "devis", "commande", "prix", "photos", "horaires", "avis"] as const;
export type Besoin = (typeof BESOINS)[number];

export const STYLES = ["clair", "chaleureux", "nuit"] as const;
export type Style = (typeof STYLES)[number];

/** Toutes portent du texte blanc. */
export const COULEURS = { bleu: "#1f5fa6", canard: "#0f6d6d", vert: "#22733f", ocre: "#9a4f0d", rouge: "#a83232", violet: "#6540af" } as const;
export type Couleur = keyof typeof COULEURS;

export const besoins: Record<Besoin, { nom: string; icone: NomIcone }> = {
  "rendez-vous": { nom: "Réserver ou prendre rendez-vous", icone: "agenda" },
  devis: { nom: "Demander un devis", icone: "devis" },
  commande: { nom: "Commander et passer chercher", icone: "enseigne" },
  prix: { nom: "Voir mes prix", icone: "tarifs" },
  photos: { nom: "Voir mes photos", icone: "photo" },
  horaires: { nom: "Trouver mes horaires et mon adresse", icone: "heures" },
  avis: { nom: "Lire des avis", icone: "personne" },
};

export const styles: Record<Style, string> = { clair: "Clair", chaleureux: "Chaleureux", nuit: "Nuit" };
export const couleurs: Record<Couleur, string> = { bleu: "Bleu", canard: "Bleu canard", vert: "Vert", ocre: "Ocre", rouge: "Rouge", violet: "Violet" };

export const generateur = {
  titre: "Essayez votre futur site",
  description: "Dites votre activité et ce qu’il vous faut : une première ébauche de votre site s’affiche aussitôt. Gratuit, sans inscription.",
  texte: "Votre activité, ce qu’il vous faut, et une première ébauche s’affiche.",
  activite: "Votre activité",
  activiteExemple: "Exemple : menuisier",
  essais: ["Boulangerie", "Menuisier", "Coiffeuse", "Garage", "Gîte"],
  essaisNom: "Essayer avec un exemple",
  nom: "Le nom de votre entreprise (facultatif)",
  ville: "Votre ville (facultatif)",
  besoins: "Sur le site, vos clients peuvent…",
  fabriquer: "Voir mon site",
  prive: "Rien n’est envoyé : le site se fabrique sur votre appareil.",
  erreur: "Écrivez votre activité pour commencer. Un mot suffit.",
  resultat: "Voici votre ébauche",
  resultatTexte: "Les textes et les photos sont des exemples. Tout marche au toucher, essayez.",
  apercu: "Ébauche de votre site",
  agrandir: "Plein écran",
  fermer: "Fermer",
  largeur: "Taille de l’écran",
  telephone: "Téléphone",
  ordinateur: "Ordinateur",
  style: "Style",
  couleur: "Couleur",
  couleurMetier: "Couleur du métier",
  services: "Vos services, un par ligne",
  modifier: "Modifier mes réponses",
  vouloir: "Je veux ce site",
  suite: "Je pars de cette ébauche pour créer un site à vous, avec vos mots et vos photos.",
  lien: { titre: "Et le vôtre, il donnerait quoi ?", texte: "Dites votre activité, une première ébauche s’affiche.", bouton: "Essayer" },
} as const;

/** Ce que Bertrand lit dans la demande de devis. */
export const resumeEbauche = {
  debut: "J’ai essayé une ébauche sur votre site.",
  activite: "Activité",
  besoins: "Mes clients doivent pouvoir",
  style: "Style",
  services: "Services",
} as const;
