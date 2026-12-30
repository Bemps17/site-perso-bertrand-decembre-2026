/** Une visite telle que PostHog la rend : voir la requête de `posthog.ts`. */
export type Pas = readonly [quand: string, evenement: string, page: string];
export type LigneRecue = readonly [
  id: string, visiteur: string, debut: string, secondes: number, ville: string | null, pays: string | null,
  appareil: string | null, origine: string | null, campagne: string | null, pas: readonly Pas[],
];

export type Visite = {
  id: string;
  visiteur: string;
  debut: Date;
  secondes: number;
  lieu: string | null;
  appareil: string | null;
  source: string;
  pages: string[];
  actions: string[];
};

export type Part = { nom: string; nombre: number };
export type Resume = {
  visiteurs: number;
  visites: number;
  pagesVues: number;
  /** Visiteurs qui ont laissé une demande : rappel ou devis. */
  contacts: number;
  jours: { jour: string; visites: number }[];
  pages: Part[];
  sources: Part[];
  lieux: Part[];
  appareils: Part[];
  actions: Part[];
  dernieres: Visite[];
};

export const DIRECT = "Accès direct";
const CONTACTS = new Set(["rappel_envoye", "devis_envoye"]);
/** Ce qui mérite d'être lu, dans les mots de Bertrand. */
const ACTIONS: Record<string, string> = {
  tarifs_ouverts: "Tarifs ouverts",
  contact_ouvert: "Fenêtre de rappel ouverte",
  rappel_commence: "Numéro commencé",
  rappel_envoye: "Demande de rappel envoyée",
  whatsapp_clique: "WhatsApp ouvert",
  devis_etape: "Devis commencé",
  devis_envoye: "Demande de devis envoyée",
  demo_ouverte: "Démonstration ouverte",
  ebauche_creee: "Ébauche de site essayée",
  ebauche_voulue: "« Je veux ce site » touché",
  contact_echec: "Envoi raté",
};
const APPAREILS: Record<string, string> = { Mobile: "Téléphone", Desktop: "Ordinateur", Tablet: "Tablette" };
const PAGES: Record<string, string> = {
  "/": "Accueil",
  "/a-propos": "Qui je suis",
  "/aide-ia": "Aide à l’IA",
  "/creation-site-internet-la-rochelle": "La Rochelle",
  "/confidentialite": "Confidentialité",
  "/mentions-legales": "Mentions légales",
  "/essayer": "Essai de site",
  "/identite-visuelle": "Identité visuelle",
  "/realisations": "Réalisations",
};
const MOTEURS: readonly [RegExp, string][] = [
  [/(^|\.)google\./, "Google"], [/(^|\.)bing\.com$/, "Bing"], [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"], [/(^|\.)qwant\.com$/, "Qwant"], [/(^|\.)ecosia\.org$/, "Ecosia"],
  [/(^|\.)(facebook|fb)\.com$/, "Facebook"], [/(^|\.)instagram\.com$/, "Instagram"], [/(^|\.)(linkedin\.com|lnkd\.in)$/, "LinkedIn"], [/(^|\.)(chatgpt|openai)\.com$/, "ChatGPT"],
];

const JOUR = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" });
/** Le jour en France, sous la forme 2026-12-25. */
export const jourParis = (date: Date): string => JOUR.format(date);

/** Les derniers jours, du plus ancien à aujourd'hui. Compté à midi : un changement d'heure ne double aucun jour. */
export function derniersJours(nombre: number, maintenant: Date): string[] {
  const midi = Date.parse(`${jourParis(maintenant)}T12:00:00Z`);
  return Array.from({ length: nombre }, (_, i) => new Date(midi - (nombre - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}

export function nommerPage(chemin: string): string {
  const net = chemin.replace(/\/+$/, "") || "/";
  if (PAGES[net]) return PAGES[net];
  const morceaux = net.slice(1).split("/").map((m) => m.replaceAll("-", " "));
  const noms = morceaux.map((m) => m.charAt(0).toUpperCase() + m.slice(1));
  return [PAGES[`/${net.split("/")[1]}`] ?? noms[0], ...noms.slice(1)].join(" : ");
}

function nommerSource(origine: string | null, campagne: string | null): string {
  if (campagne) return campagne;
  if (!origine || origine === "$direct") return DIRECT;
  return MOTEURS.find(([forme]) => forme.test(origine))?.[1] ?? origine.replace(/^www\./, "");
}

const nomsPays = new Intl.DisplayNames("fr", { type: "region" });
function nommerLieu(ville: string | null, pays: string | null): string | null {
  const nom = pays && /^[A-Z]{2}$/.test(pays) ? nomsPays.of(pays) : null;
  if (!ville) return nom ?? null;
  return nom && pays !== "FR" ? `${ville}, ${nom}` : ville;
}

function lireVisite([id, visiteur, debut, secondes, ville, pays, appareil, origine, campagne, pas]: LigneRecue): Visite {
  const pages: string[] = [];
  const actions: string[] = [];
  for (const [, evenement, page] of pas) {
    if (evenement === "$pageview") {
      const nom = nommerPage(page);
      if (pages.at(-1) !== nom) pages.push(nom);
    }
    const action = ACTIONS[evenement];
    if (action && !actions.includes(action)) actions.push(action);
  }
  return {
    id, visiteur, debut: new Date(debut), secondes, lieu: nommerLieu(ville, pays), source: nommerSource(origine, campagne), pages, actions,
    appareil: appareil && (APPAREILS[appareil] ?? appareil),
  };
}

function compter(noms: Iterable<string>, garder = 8): Part[] {
  const parts = new Map<string, number>();
  for (const nom of noms) parts.set(nom, (parts.get(nom) ?? 0) + 1);
  return [...parts].map(([nom, nombre]) => ({ nom, nombre })).sort((a, b) => b.nombre - a.nombre || a.nom.localeCompare(b.nom, "fr")).slice(0, garder);
}

export function resumer(lignes: readonly LigneRecue[], jours: number, maintenant = new Date()): Resume {
  const periode = derniersJours(jours, maintenant);
  const gardees = lignes.filter((l) => jourParis(new Date(l[2])) >= periode[0]!);
  const visites = gardees.map(lireVisite).sort((a, b) => b.debut.getTime() - a.debut.getTime());
  const vues = gardees.flatMap((l) => l[9].filter((p) => p[1] === "$pageview").map((p) => nommerPage(p[2])));
  const parJour = new Map<string, number>();
  for (const v of visites) parJour.set(jourParis(v.debut), (parJour.get(jourParis(v.debut)) ?? 0) + 1);
  return {
    visiteurs: new Set(visites.map((v) => v.visiteur)).size,
    visites: visites.length,
    pagesVues: vues.length,
    contacts: new Set(gardees.filter((l) => l[9].some((p) => CONTACTS.has(p[1]))).map((l) => l[1])).size,
    jours: periode.map((jour) => ({ jour, visites: parJour.get(jour) ?? 0 })),
    pages: compter(vues),
    sources: compter(visites.map((v) => v.source)),
    lieux: compter(visites.map((v) => v.lieu ?? "Inconnu")),
    appareils: compter(visites.map((v) => v.appareil ?? "Inconnu")),
    actions: compter(visites.flatMap((v) => v.actions), 10),
    dernieres: visites.slice(0, 30),
  };
}
