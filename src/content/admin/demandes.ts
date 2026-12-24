/** Demandes de contact dans l'administration : onglets et effacement au bout d'un an. */
export const DEMANDES = {
  onglets: { "a-traiter": "À traiter", traitees: "Traitées", "a-effacer": "À effacer" },
  vide: {
    "a-traiter": "Tout est à jour. Les prochaines demandes envoyées depuis le site arriveront ici.",
    traitees: "Rien ici pour l’instant. Une demande arrive dans cette liste quand vous touchez « C’est fait ».",
    "a-effacer": "Rien à effacer. Le site vous préviendra un mois avant la fin de l’année promise.",
  },
  effacerAide: "Votre page Confidentialité promet d’effacer une demande un an après le dernier échange. Gardez-la seulement si vous vous êtes parlé depuis.",
  effacerAvant: (date: string) => `À effacer avant le ${date}`,
  garder: "Garder un an de plus",
  remettre: "Remettre à traiter",
  rappelTitre: (n: number) => (n === 1 ? "Une demande à effacer" : `${n} demandes à effacer`),
  rappelTexte: "Le dernier échange date de presque un an ou plus.",
} as const;
