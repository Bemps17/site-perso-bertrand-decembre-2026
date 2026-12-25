import type { Panne } from "@/lib/visites/posthog";

const nombre = (n: number) => n.toLocaleString("fr-FR");

export const VISITES = {
  titre: "Visites",
  periodes: { 1: "Aujourd’hui", 7: "7 jours", 30: "30 jours", 90: "90 jours" },
  attente: "Je compte vos visites…",
  chiffres: { visiteurs: "Visiteurs", visites: "Visites", pagesVues: "Pages vues", contacts: "Ont laissé une demande" },
  parJour: "Visites par jour",
  tableau: "Lire les chiffres jour par jour",
  jour: "Jour",
  infobulle: (jour: string, n: number) => `${jour} : ${nombre(n)} visite${n > 1 ? "s" : ""}`,
  listes: { pages: "Pages les plus vues", actions: "Ce qu’ils ont fait", sources: "D’où ils arrivent", lieux: "Villes", appareils: "Appareils" },
  dernieres: "Dernières visites",
  suite: (n: number) => (n > 1 ? `Voir les ${n} visites d’avant` : "Voir la visite d’avant"),
  sansLieu: "Ville inconnue",
  bref: "moins d’une minute",
  minutes: (n: number) => `${nombre(n)} min`,
  vide: "Aucune visite sur cette période.",
  videAide: "Vos propres visites ne sont pas comptées quand vous êtes connecté à l’administration.",
  coupe: "Il y a beaucoup de visites : seules les 5 000 dernières sont comptées ici.",
  comprendre: "Comment lire ces chiffres",
  limites: [
    "Personne n’est nommé : le site ne pose pas de cookie. Vous connaissez un visiteur seulement s’il vous écrit.",
    "Quelqu’un qui revient un autre jour compte comme un nouveau visiteur.",
    "La ville est approximative. Sur un téléphone en 4G ou 5G, c’est souvent celle de l’opérateur.",
    "Ceux qui bloquent la mesure ou la refusent n’apparaissent pas.",
  ],
} as const;

export const CLE_POSTHOG = {
  titre: "Votre clé PostHog",
  intro: "PostHog compte les visites. La clé permet à cette page de lire les chiffres, sans rien pouvoir changer.",
  etapes: [
    "Ouvrez la page des clés de PostHog et connectez-vous.",
    "Touchez « Create personal API key » et donnez-lui un nom.",
    "Dans les droits (« Scopes »), cherchez « Query » et choisissez « Read ». Laissez le reste sur « No access ».",
    "Créez la clé, copiez-la tout de suite, puis collez-la ici.",
  ],
  lien: { href: "https://eu.posthog.com/settings/user-api-keys", texte: "Ouvrir la page des clés" },
  champ: "Clé PostHog",
  aide: "Elle est chiffrée, gardée sur le serveur et jamais réaffichée. Elle n’est pas dans vos sauvegardes.",
  enregistrer: "Essayer et enregistrer",
  presente: "Votre clé PostHog est enregistrée.",
  remplacer: "Remplacer la clé",
  effacer: "Effacer la clé",
  format: "Une clé personnelle PostHog commence par « phx_ ».",
} as const;

export const PANNES_POSTHOG: Record<Panne, string> = {
  "sans-cle": "Enregistrez d’abord votre clé PostHog, en bas de cette page.",
  cle: "PostHog refuse cette clé. Vérifiez qu’elle a le droit « Query : Read », ou créez-en une nouvelle.",
  limite: "PostHog limite les lectures pour l’instant. Réessayez dans quelques minutes.",
  panne: "PostHog ne répond pas. Réessayez dans un moment.",
};
