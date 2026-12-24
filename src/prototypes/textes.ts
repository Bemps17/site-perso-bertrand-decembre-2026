import type { Teinte } from "./ciel";

/** Phrase choisie par Bertrand le 24 décembre 2026. */
export const heros = {
  nom: "Bertrand Fouquet",
  totem: ["Caméléon", "du numérique"],
  suite: "Capable de s’adapter à votre projet et à votre situation.",
} as const;

export type Metier = {
  cle: "boulangerie" | "paysagiste" | "coiffure" | "garage";
  nom: string;
  titre: string;
  bouton: string;
  modules: readonly [string, string, string];
  /** Couleur du site montré, puis celle que prend la lumière du décor. */
  couleur: string;
  fond: string;
  encre: string;
  teinte: Teinte;
};

/** Des exemples de démonstration : aucun client, aucun nom d'entreprise. */
export const metiers: readonly Metier[] = [
  { cle: "boulangerie", nom: "Boulangerie", titre: "Le pain sort du four", bouton: "Commander", modules: ["Commande", "Horaires", "Fournées"], couleur: "#e8892b", fond: "#fff4e4", encre: "#3a1f0b", teinte: [1, 0.86, 0.62] },
  { cle: "paysagiste", nom: "Paysagiste", titre: "Votre jardin, repensé", bouton: "Demander un devis", modules: ["Devis", "Avant et après", "Zones"], couleur: "#2f9e5b", fond: "#edf8ee", encre: "#0f2c1a", teinte: [0.5, 1.15, 0.62] },
  { cle: "coiffure", nom: "Coiffure", titre: "Un moment pour vous", bouton: "Prendre rendez-vous", modules: ["Agenda", "Prestations", "Rappels"], couleur: "#d8487f", fond: "#fff0f4", encre: "#3b0f22", teinte: [1.2, 0.55, 0.8] },
  { cle: "garage", nom: "Garage", titre: "On répare, vous roulez", bouton: "Suivre ma voiture", modules: ["Suivi", "Entretien", "Factures"], couleur: "#2784d8", fond: "#eaf3fc", encre: "#0b2138", teinte: [0.5, 0.86, 1.5] },
];

export const NEUTRE: Teinte = [1, 1, 1];
