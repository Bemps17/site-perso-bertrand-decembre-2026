/** Règles des avis, les mêmes à l'écran et sur le serveur. Sources dans docs/ARCHITECTURE.md. */
export const AVIS_MAX = 600;
export const REPONSE_MAX = 400;
/** Au-delà, un avis ne dit plus grand-chose du travail d'aujourd'hui. */
export const AVIS_ANNEES = 5;
/** Sur l'accueil. La page des avis les montre tous. */
export const EN_AVANT_MAX = 3;

/** Les seules raisons de ne pas publier. « Il est négatif » n'en est pas une : ce serait tromper les visiteurs. */
export const MOTIFS = ["insultes", "prive", "hors-sujet"] as const;
export type Motif = (typeof MOTIFS)[number];

export const FONDS = ["clair", "sombre"] as const;
export type Fond = (typeof FONDS)[number];

/** Les fichiers dont le site sait faire un logo. */
export const estUnLogo = (nom: string) => /\.(png|jpe?g|webp)$/i.test(nom);

/** « 2026-12-24 » donne « décembre 2026 ». */
export const moisLisible = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "Europe/Paris" });
