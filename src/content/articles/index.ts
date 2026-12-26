import type { NomIcone } from "@/components/ui/icone";

/** Textes des pages du blog. Le cadre d'un article est dans docs/BLOG.md. */
export const blog = {
  titre: "Blog",
  recherche: "Blog : sites internet, IA et cosmos",
  texte: "Des réponses simples sur les sites, l’IA, l’espace et les nouvelles technologies.",
  description: "Prix d’un site, référencement local, IA, espace : des articles courts et sourcés, écrits pour les artisans, commerçants et indépendants.",
  vide: "Les premiers articles arrivent bientôt.",
  filtre: "Choisir un sujet",
  tout: "Tout",
  lire: "Lire l’article",
  ouvrir: "Lire sur",
  anglais: "en anglais",
  minutes: "min de lecture",
  misAJour: "Mis à jour le",
  sources: "Sources",
  consulte: "consulté le",
  credit: "Photo :",
  assiste: "Brouillon préparé avec une IA, relu et complété par Bertrand.",
  aRelire: "Brouillon préparé avec une IA. À relire par Bertrand : visible seulement sur l’aperçu.",
  tous: "Tous les articles",
  autres: "À lire aussi",
  flux: "Flux RSS",
} as const;

export const CATEGORIES = {
  web: { nom: "Sites et applis", icone: "site" },
  ia: { nom: "IA", icone: "autre" },
  cosmos: { nom: "Cosmos", icone: "cosmos" },
  tech: { nom: "Nouvelles technologies", icone: "tech" },
  journal: { nom: "Mon journal", icone: "photo" },
} as const satisfies Record<string, { nom: string; icone: NomIcone }>;
export type Categorie = keyof typeof CATEGORIES;

/** Le journal de Bertrand : ses journées en photos, sur sa propre page. */
export const JOURNAL = "journal" satisfies Categorie;
export const journal = {
  titre: "Mon journal",
  recherche: "Mon journal en photos, La Rochelle",
  texte: "Mes journées en photos, à La Rochelle et autour.",
  description: "Balades, rencontres et projets en cours : le journal en photos de Bertrand Fouquet, à La Rochelle.",
  vide: "Les premières photos arrivent bientôt.",
  chemin: "/blog/journal",
  lire: "Lire la suite",
  vers: "Voir mes journées en photos",
} as const;

/** Où mène la fin de l'article. */
export const OFFRES = {
  "sites-web": { icone: "site", texte: "Besoin d’un site ? Voir ce que je propose" },
  "outils-sur-mesure": { icone: "appli", texte: "Besoin d’une appli ? Voir ce que je propose" },
} as const satisfies Record<string, { icone: NomIcone; texte: string }>;
export type OffreLiee = keyof typeof OFFRES;

export type Couverture = { fichier: string; alt: string; largeur: number; hauteur: number; credit?: string; creditLien?: string; /** Version 1200 × 630 pour les réseaux. */ partage?: string };

type Commun = {
  titre: string;
  chapo: string;
  categorie: Categorie;
  couverture?: Couverture;
  /** Date au format AAAA-MM-JJ. */
  publieLe: string;
  /** Sans relecture, un article ne se montre que sur un aperçu. */
  relu: boolean;
};

export type Article = Commun & {
  format: "article";
  slug: string;
  corps: Noeud;
  sources: readonly Source[];
  seo: { titre: string; description: string };
  misAJourLe?: string;
  origine: "ecrit" | "assiste";
  offreLiee?: OffreLiee;
};
/** Un article lu dans la base : ceux du dépôt n'ont pas de photos de journal. */
export type ArticleLu = Article & { photos?: readonly Couverture[] };
export type Source = { titre: string; adresse: string; consulteLe: string };
export type Lien = Commun & { format: "lien"; adresse: string; site: string; auteur?: string; langue: "fr" | "en" };
export type Billet = ArticleLu | Lien;

/** Un morceau de texte riche, tel que Payload l'enregistre (Lexical). */
export type Noeud = { type: string; children?: readonly Noeud[]; [cle: string]: unknown };

/** Une ligne par sorte de bloc ; dans un texte, `[mots](adresse)` fait un lien et `**mots**` du gras. */
export type Bloc = { h2: string } | { h3: string } | { p: string } | { ul: readonly string[] } | { ol: readonly string[] } | { citation: string } | { encadre: string };

const commun = { version: 1, format: "", indent: 0, direction: "ltr" };
const mot = (text: string, gras = false): Noeud => ({ type: "text", text, format: gras ? 1 : 0, detail: 0, mode: "normal", style: "", version: 1 });

function phrase(texte: string): Noeud[] {
  return texte.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/).filter(Boolean).map((morceau) => {
    const lien = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(morceau);
    if (!lien) return /^\*\*[^*]+\*\*$/.test(morceau) ? mot(morceau.slice(2, -2), true) : mot(morceau);
    return { ...commun, type: "link", version: 3, fields: { linkType: "custom", newTab: false, url: lien[2] }, children: [mot(lien[1]!)] };
  });
}

/** Transforme un article écrit à la main, ou par une IA, au format de l'administration. */
export function texteRiche(blocs: readonly Bloc[]): Noeud {
  const liste = (listType: "bullet" | "number", elements: readonly string[]): Noeud => ({
    ...commun, type: "list", listType, tag: listType === "bullet" ? "ul" : "ol", start: 1,
    children: elements.map((e, i) => ({ ...commun, type: "listitem", value: i + 1, children: phrase(e) })),
  });
  const versNoeud = (b: Bloc, i: number): Noeud => {
    if ("h2" in b) return { ...commun, type: "heading", tag: "h2", children: phrase(b.h2) };
    if ("h3" in b) return { ...commun, type: "heading", tag: "h3", children: phrase(b.h3) };
    if ("ul" in b) return liste("bullet", b.ul);
    if ("ol" in b) return liste("number", b.ol);
    if ("citation" in b) return { ...commun, type: "quote", children: phrase(b.citation) };
    if ("encadre" in b) return { type: "block", version: 2, format: "", fields: { id: `encadre-${i}`, blockName: "", blockType: "encadre", texte: b.encadre } };
    return { ...commun, type: "paragraph", textFormat: 0, textStyle: "", children: phrase(b.p) };
  };
  return { type: "root", ...commun, children: blocs.map(versNoeud) };
}

/** Les mots d'un texte riche, encadrés compris. */
export function texteBrut(noeud: Noeud): string {
  if (typeof noeud.text === "string") return noeud.text;
  if (noeud.type === "block") return String((noeud.fields as { texte?: string }).texte ?? "");
  return (noeud.children ?? []).map(texteBrut).join(noeud.type === "root" || noeud.type === "list" ? "\n" : "");
}

/** Colle les signes doubles au mot qui précède : jamais un « ? » seul en début de ligne. */
export const typo = (texte: string): string => texte.replace(/ (?=[:;?!»€%])/g, "\u00a0").replace(/« /g, "«\u00a0").replace(/(\d) (?=\d{3})/g, "$1\u202f");

/** À 220 mots par minute, une minute au moins. */
export const minutes = (corps: Noeud): number => Math.max(1, Math.round(texteBrut(corps).split(/\s+/).filter(Boolean).length / 220));

export const dateLongue = (date: string): string => new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
