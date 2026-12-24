/** Listes de l'espace « Clients ». Les mots affichés sont dans src/content/admin/clients.ts. */
export const ETAPES = ["a-contacter", "contacte", "interesse", "rdv", "devis", "gagne", "perdu"] as const;
export type Etape = (typeof ETAPES)[number];

export const METIERS = ["batiment", "commerce", "hebergement", "loisirs", "bien-etre", "association", "services", "autre"] as const;
export type Metier = (typeof METIERS)[number];

export const ORIGINES = ["site", "saisie", "fichier", "annuaire"] as const;
export type Origine = (typeof ORIGINES)[number];

/** Ce que l'on note soi-même après s'être parlé. */
export const CONTACTS = ["appel", "message", "email", "rdv", "note"] as const;
export type Contact = (typeof CONTACTS)[number];

/** Les suivants, l'outil les inscrit tout seul. */
export const ECHANGES = [...CONTACTS, "demande", "etape", "opposition", "document"] as const;
export type SorteEchange = (typeof ECHANGES)[number];

/** Nombre de jours avant la prochaine action. */
export const DELAIS = { "aujourd-hui": 0, demain: 1, "trois-jours": 3, semaine: 7, mois: 30 } as const;
export type Delai = keyof typeof DELAIS;
