/** Grille choisie par Bertrand le 23 décembre 2026. Le seul endroit où les prix sont écrits. */
export const tarifs = {
  bouton: "Voir mes tarifs",
  devis: "Demander un devis",
  fermer: "Masquer les tarifs",
  liste: [
    { nom: "Site d’une page", prix: "750\u00a0€" },
    { nom: "Site de 4 pages", prix: "1\u202f200\u00a0€" },
    { nom: "Refonte de votre site", prix: "dès 750\u00a0€" },
    { nom: "Appli sur mesure", prix: "dès 1\u202f500\u00a0€" },
    { nom: "Suivi des clients (mini-CRM)", prix: "dès 1\u202f900\u00a0€" },
  ],
  options: "Les options, comme un blog ou la prise de rendez-vous, s’ajoutent à partir de 240\u00a0€.",
  aPart: "À part, à votre nom : le nom de domaine, environ 15\u00a0€ par an, et l’hébergement, de 0 à 20\u00a0€ par mois.",
  tva: "TVA non applicable, art. 293 B du CGI.",
} as const;
