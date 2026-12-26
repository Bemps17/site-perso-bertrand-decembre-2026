import type { Teinte } from "@/scene/decor";

export type Metier = {
  cle: "boulangerie" | "paysagiste" | "coiffure" | "garage" | "plombier" | "restaurant" | "boutique" | "kine" | "gite" | "bateaux" | "association" | "autre";
  /** Disposition des blocs du petit site, dans `arrivee.css`. */
  forme: "duo" | "bandeau" | "colonne" | "pied";
  nom: string;
  titre: string;
  bouton: string;
  modules: readonly [string, string, string];
  /** Couleurs du site montré, puis celle que prend la lumière du décor. */
  couleur: string;
  fond: string;
  encre: string;
  teinte: Teinte;
  /** Un vrai site d'exemple à ouvrir, dans `public/exemples`. */
  exemple?: string;
};

/** Des exemples de démonstration : aucun client, aucun nom d'entreprise. */
export const metiers: readonly [Metier, ...Metier[]] = [
  { cle: "paysagiste", exemple: "/exemples/paysagiste/index.html", forme: "bandeau", nom: "Paysagiste", titre: "Votre jardin, repensé", bouton: "Demander un devis", modules: ["Devis", "Photos", "Zones"], couleur: "#2f9e5b", fond: "#edf8ee", encre: "#0f2c1a", teinte: [0.5, 1.15, 0.62] },
  { cle: "restaurant", exemple: "/exemples/restaurant/index.html", forme: "colonne", nom: "Restaurant", titre: "La carte du jour", bouton: "Réserver", modules: ["Menu", "Horaires", "Avis"], couleur: "#c23b3b", fond: "#fff1ee", encre: "#3a0f0f", teinte: [1.3, 0.6, 0.5] },
  { cle: "plombier", exemple: "/exemples/plombier/index.html", forme: "duo", nom: "Plombier", titre: "Eau, chauffage, énergie", bouton: "Être rappelé", modules: ["Dépannage", "Énergie", "Devis"], couleur: "#0f6cad", fond: "#eaf1f4", encre: "#0b2436", teinte: [0.5, 0.86, 1.5] },
  { cle: "bateaux", exemple: "/exemples/bateaux/index.html", forme: "pied", nom: "Location de bateaux", titre: "Prenez la mer", bouton: "Réserver", modules: ["Bateaux", "Dates", "Sorties"], couleur: "#c97a00", fond: "#e3f0f1", encre: "#05293a", teinte: [1.2, 0.95, 0.55] },
  { cle: "boulangerie", forme: "duo", nom: "Boulangerie", titre: "Le pain sort du four", bouton: "Commander", modules: ["Commande", "Horaires", "Fournées"], couleur: "#e8892b", fond: "#fff4e4", encre: "#3a1f0b", teinte: [1, 0.86, 0.62] },
  { cle: "coiffure", forme: "colonne", nom: "Coiffure", titre: "Un moment pour vous", bouton: "Prendre rendez-vous", modules: ["Agenda", "Prestations", "Rappels"], couleur: "#d8487f", fond: "#fff0f4", encre: "#3b0f22", teinte: [1.2, 0.55, 0.8] },
  { cle: "garage", forme: "pied", nom: "Garage", titre: "On répare, vous roulez", bouton: "Suivre ma voiture", modules: ["Suivi", "Entretien", "Factures"], couleur: "#2784d8", fond: "#eaf3fc", encre: "#0b2138", teinte: [0.5, 0.86, 1.5] },
  { cle: "boutique", forme: "colonne", nom: "Boutique", titre: "Les nouveautés sont là", bouton: "Voir la boutique", modules: ["Rayons", "Retrait", "Conseils"], couleur: "#7a55c7", fond: "#f5f0ff", encre: "#1f1140", teinte: [0.85, 0.65, 1.4] },
  { cle: "kine", forme: "pied", nom: "Kiné", titre: "Un rendez-vous, simplement", bouton: "Prendre rendez-vous", modules: ["Agenda", "Accès", "Soins"], couleur: "#159a9a", fond: "#e9f9f8", encre: "#062c2c", teinte: [0.45, 1.1, 1.1] },
  { cle: "gite", forme: "bandeau", nom: "Gîte", titre: "Posez vos valises", bouton: "Voir les dates", modules: ["Chambres", "Dates", "Alentours"], couleur: "#3f7fb5", fond: "#eef6fb", encre: "#0d2536", teinte: [0.6, 0.95, 1.35] },
  { cle: "association", forme: "duo", nom: "Association", titre: "Rejoignez-nous", bouton: "Adhérer", modules: ["Agenda", "Équipe", "Dons"], couleur: "#e0632f", fond: "#fff2ea", encre: "#391505", teinte: [1.25, 0.75, 0.5] },
  { cle: "autre", forme: "pied", nom: "Et le vôtre ?", titre: "Votre métier, ici", bouton: "Votre bouton", modules: ["Vos services", "Vos photos", "Vos horaires"], couleur: "#8a8f9c", fond: "#f4f5f7", encre: "#1b1e26", teinte: [1, 1, 1] },
];

/** Ceux qui défilent seuls à l'arrivée : ils ont tous un site d'exemple à ouvrir. Les autres attendent qu'on les touche. */
export const TOUR = 4;
