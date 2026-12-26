export type TypeOffre = "site" | "appli" | "identite" | "aide";
export type Tarif = { nom: string; prix: string; pour: TypeOffre };

/** Décision de Bertrand, 26 décembre 2026 : une appli se chiffre après étude du besoin, jamais avant. */
export const SUR_DEVIS = "sur devis";
export const APPLI: Tarif = { nom: "Appli sur mesure", prix: SUR_DEVIS, pour: "appli" };

/** Grille choisie par Bertrand le 23 décembre 2026, identité visuelle ajoutée le 24. Le seul endroit où les prix sont écrits. */
const liste: readonly Tarif[] = [
  { nom: "Site d’une page", prix: "750\u00a0€", pour: "site" },
  { nom: "Site de 4 pages", prix: "1\u202f200\u00a0€", pour: "site" },
  { nom: "Refonte de votre site", prix: "dès 750\u00a0€", pour: "site" },
  APPLI,
  { nom: "Logo", prix: "dès 300\u00a0€", pour: "identite" },
  { nom: "Logo et charte graphique", prix: "dès 550\u00a0€", pour: "identite" },
  { nom: "Projet d’enseigne", prix: "dès 200\u00a0€", pour: "identite" },
  { nom: "Carte, flyer ou affiche", prix: "dès 90\u00a0€", pour: "identite" },
];

/** Options d'un site, montrées seulement sur sa page. */
const options: readonly Tarif[] = [
  { nom: "2 pages en plus", prix: "240\u00a0€", pour: "site" },
  { nom: "Prise de rendez-vous", prix: "250\u00a0€", pour: "site" },
  { nom: "Référencement local", prix: "300\u00a0€", pour: "site" },
  { nom: "Blog", prix: "350\u00a0€", pour: "site" },
  { nom: "Devis en plusieurs étapes", prix: "450\u00a0€", pour: "site" },
  { nom: "Espace client", prix: "1\u202f500\u00a0€", pour: "site" },
];

export const tarifs = {
  bouton: "Voir mes tarifs",
  devis: "Demander un devis",
  fermer: "Masquer les tarifs",
  liste,
  options,
  titreOptions: "En option",
  resumeOptions: "Les options, comme un blog ou la prise de rendez-vous, s’ajoutent à partir de 240\u00a0€.",
  aPart: "À part, à votre nom : le nom de domaine, environ 15\u00a0€ par an, et l’hébergement, de 0 à 20\u00a0€ par mois.",
  /** À la place de `aPart` pour l’identité visuelle : ni domaine ni hébergement à payer. */
  aPartIdentite: "L’impression et la fabrication de l’enseigne sont facturées à part.",
  tva: "TVA non applicable, art. 293 B du CGI.",
} as const;

/** Ce que l'administration peut changer ; les libellés des boutons restent ici. */
export type Tarifs = Omit<typeof tarifs, "liste" | "options" | "resumeOptions" | "aPart" | "tva"> & {
  liste: readonly Tarif[];
  options: readonly Tarif[];
  resumeOptions: string;
  aPart: string;
  tva: string;
};
