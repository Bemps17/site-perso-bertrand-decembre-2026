import * as z from "zod/mini";
import { CATEGORIES, texteRiche, type Bloc, type Categorie } from "@/content/articles";

/** Le plan d'un article : ce que rend l'IA, ce qu'on colle, et ce qui devient un brouillon. Règles : docs/BLOG.md. */
export type Plan = {
  titre: string;
  chapo: string;
  categorie?: Categorie;
  seo: { titre?: string; description?: string };
  blocs: Bloc[];
  sources: { titre: string; adresse: string }[];
  aVerifier: string[];
};

const LONGUEURS = { titre: 70, chapo: 220, seoTitre: 60, seoDescription: 155, encadre: 400 } as const;

const texte = z.catch(z.string(), "");
const liste = z.catch(z.array(z.string()), []);
const bloc = z.object({ type: z.string(), texte, text: texte, elements: liste, items: liste });
// Les deux façons d'écrire un plan : celle d'aujourd'hui, et celle de l'ancien « Lablog ».
const recu = z.object({
  titre: texte, title: texte, chapo: texte, excerpt: texte, categorie: texte, category: texte,
  seo: z.catch(z.object({ titre: texte, description: texte }), { titre: "", description: "" }),
  blocs: z.catch(z.array(bloc), []), blocks: z.catch(z.array(bloc), []),
  sources: z.catch(z.array(z.object({ titre: texte, adresse: texte })), []),
  aVerifier: liste,
});

/** Coupe entre deux mots. */
export function couper(valeur: string, max: number): string {
  const propre = valeur.replace(/\s+/g, " ").trim();
  if (propre.length <= max) return propre;
  const debut = propre.slice(0, max);
  return `${debut.slice(0, Math.max(debut.lastIndexOf(" "), max / 2)).replace(/[\s,;:.]+$/, "")}…`;
}

/** Les premières phrases entières qui tiennent dans la place. */
function premieresPhrases(valeur: string, max: number): string {
  let gardees = "";
  for (const phrase of valeur.replace(/\s+/g, " ").split(/(?<=[.!?…]) /)) {
    if (`${gardees} ${phrase}`.trim().length > max) break;
    gardees = `${gardees} ${phrase}`.trim();
  }
  return gardees || couper(valeur, max);
}

const sansMarques = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");
/** Retire les repères de recherche de l'IA (【2†L6】), les tirets longs et les espaces en trop. */
const nettoyer = (t: string) => t.replace(/【[^】]*】/g, "").replace(/\u2011/g, "-").replace(/\s+—\s+/g, ", ").replace(/[ \t]+/g, " ").trim();

function versBloc({ type, ...b }: z.infer<typeof bloc>): Bloc | null {
  const t = nettoyer(b.texte || b.text);
  const elements = (b.elements.length ? b.elements : b.items).map(nettoyer).filter(Boolean);
  if (type === "ul" || type === "ol") return elements.length ? (type === "ul" ? { ul: elements } : { ol: elements }) : null;
  if (!t) return null;
  if (type === "h2" || type === "h3") return type === "h2" ? { h2: sansMarques(t) } : { h3: sansMarques(t) };
  if (type === "citation") return { citation: t };
  if (type === "encadre") return { encadre: couper(sansMarques(t), LONGUEURS.encadre) };
  return { p: t };
}

const adresseWeb = (a: string) => {
  try {
    return new URL(a).protocol === "https:";
  } catch {
    return false;
  }
};

const texteDe = (b: Bloc): string => Object.values(b).flat().join(" ");

function finir(p: Omit<Plan, "aVerifier"> & { aVerifier?: string[] }): Plan | null {
  if (!p.blocs.length) return null;
  const premier = p.blocs.find((b) => "p" in b) ?? p.blocs[0]!;
  const titre = couper(sansMarques(nettoyer(p.titre)), LONGUEURS.titre);
  if (!titre) return null;
  return {
    ...p,
    titre,
    chapo: premieresPhrases(sansMarques(nettoyer(p.chapo)) || sansMarques(texteDe(premier)), LONGUEURS.chapo),
    seo: { titre: p.seo.titre && couper(nettoyer(p.seo.titre), LONGUEURS.seoTitre), description: p.seo.description && couper(nettoyer(p.seo.description), LONGUEURS.seoDescription) },
    sources: p.sources.filter((s, i) => adresseWeb(s.adresse) && p.sources.findIndex((x) => x.adresse === s.adresse) === i).map((s) => ({ titre: couper(nettoyer(s.titre) || new URL(s.adresse).hostname, 160), adresse: s.adresse })),
    aVerifier: (p.aVerifier ?? []).map(nettoyer).filter(Boolean),
  };
}

/** Lit un plan écrit en JSON. `null` si ce n'en est pas un. */
export function lirePlan(json: string): Plan | null {
  let objet: unknown;
  try {
    objet = JSON.parse(json.trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch {
    return null;
  }
  const lu = recu.safeParse(objet);
  if (!lu.success) return null;
  const { data: d } = lu;
  const categorie = d.categorie || d.category;
  return finir({
    titre: d.titre || d.title,
    chapo: d.chapo || d.excerpt,
    categorie: categorie in CATEGORIES ? (categorie as Categorie) : undefined,
    seo: d.seo,
    blocs: (d.blocs.length ? d.blocs : d.blocks).map(versBloc).filter((b) => b !== null),
    sources: d.sources,
    aVerifier: d.aVerifier,
  });
}

/** Une ligne courte, sans point final, entourée de vide : c'est un titre de partie. */
const ressembleAUnTitre = (l: string) => l.length <= 90 && !/[.!…:;,]$/.test(l) && /^[\p{Lu}\d«]/u.test(l);

/** Lit un texte collé, avec ou sans marques Markdown, sans en changer un mot. */
export function lireTexte(brut: string): Plan | null {
  const paquets = brut.replace(/\r/g, "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const blocs: Bloc[] = [];
  const sources: Plan["sources"] = [];
  let titre = "";
  let dansSources = false;
  const avecTitres = /^#{1,4} /m.test(brut);

  const lireLignes = (lignes: string[], seul: boolean, suivi: boolean) => {
    let courant: { sorte: "p" | "ul" | "ol" | "citation"; lignes: string[] } | null = null;
    const fermer = () => {
      if (courant?.sorte === "ul") blocs.push({ ul: courant.lignes });
      else if (courant?.sorte === "ol") blocs.push({ ol: courant.lignes });
      else if (courant?.sorte === "citation") blocs.push({ citation: courant.lignes.join(" ") });
      else if (courant) blocs.push({ p: courant.lignes.join(" ") });
      courant = null;
    };
    const ajouter = (sorte: NonNullable<typeof courant>["sorte"], ligne: string) => {
      if (courant?.sorte !== sorte) fermer();
      courant ??= { sorte, lignes: [] };
      courant.lignes.push(ligne);
    };
    for (const ligne of lignes) {
      const enTete = /^(#{1,6})\s+(.+?)#*$/.exec(ligne) ?? (/^\*\*([^*]+)\*\*$/.test(ligne) ? ["", "##", ligne.slice(2, -2)] : null);
      const devine = !enTete && !avecTitres && seul && lignes.length === 1 && ressembleAUnTitre(ligne) && (suivi || !titre);
      const tete = enTete ? sansMarques(enTete[2]!.trim()) : devine ? ligne : "";
      if (tete) {
        fermer();
        dansSources = /^(sources?|références?)\s*:?$/i.test(tete);
        if (dansSources) continue;
        if (!titre && blocs.length === 0) titre = tete;
        else blocs.push(enTete && enTete[1]!.length > 2 ? { h3: tete } : { h2: tete });
        continue;
      }
      const puce = /^[-*•–]\s+(.+)$/.exec(ligne)?.[1];
      const numero = /^\d{1,2}[.)]\s+(.+)$/.exec(ligne)?.[1];
      if (dansSources) {
        const adresse = /https:\/\/[^\s)\]>]+/.exec(ligne)?.[0];
        if (adresse) sources.push({ titre: sansMarques((puce ?? numero ?? ligne).replace(/\]\([^)]*\)/, "]").replace(adresse, "")).replace(/[[\]()<>]|[\s:,–-]+$/g, "").trim(), adresse });
        continue;
      }
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(ligne)) fermer();
      else if (puce) ajouter("ul", puce);
      else if (numero) ajouter("ol", numero);
      else if (ligne.startsWith(">")) ajouter("citation", ligne.replace(/^>\s*/, ""));
      else ajouter("p", ligne);
    }
    fermer();
  };
  paquets.forEach((p, i) => lireLignes(p.split("\n").map((l) => l.trim()).filter(Boolean), true, i < paquets.length - 1));

  const debut = blocs[0] && "p" in blocs[0] ? sansMarques(blocs[0].p) : "";
  return finir({ titre: titre || couper(debut, LONGUEURS.titre), chapo: "", seo: {}, blocs, sources });
}

/** Ne garde que les liens permis : une page du site ou une source citée. Les autres redeviennent du texte. */
export function garderLiens(plan: Plan, permis: readonly string[]): Plan {
  const trier = (t: string) => t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (tout, mots: string, adresse: string) => (permis.includes(adresse) ? tout : mots));
  const blocs = plan.blocs.map((b) => Object.fromEntries(Object.entries(b).map(([cle, v]) => [cle, Array.isArray(v) ? v.map(trier) : trier(v as string)])) as Bloc);
  return { ...plan, blocs };
}

const NOMBRE = /\d+(?:[ \u00a0\u202f]\d{3})*(?:[.,]\d+)?(?:[ \u00a0\u202f]?%)?/g;
const nombres = (t: string) => [...new Set(t.replace(/\[À VÉRIFIER[^\]]*\]/g, "").replace(/https?:\/\/\S+|\]\(\/[^)]*\)/g, "").match(NOMBRE) ?? [])];
const valeur = (n: string) => n.replace(/[ \u00a0\u202f%]/g, "").replace(",", ".");

/**
 * L'IA peut inventer un chiffre malgré la consigne : celui qui n'est ni dans les notes ni dans la demande reçoit
 * une marque « À VÉRIFIER », et l'article ne se publie pas tant qu'elle reste. Un chiffre seul (« 3 étapes ») passe.
 */
export function signalerChiffres(plan: Plan, appuis: string): Plan {
  const connus = new Set(nombres(appuis).map(valeur));
  const aVerifier = [...plan.aVerifier];
  const marquer = (t: string) => {
    const inconnus = nombres(t).filter((n) => !/^\d$/.test(n) && !connus.has(valeur(n)));
    if (!inconnus.length) return t;
    aVerifier.push(`${inconnus.join(", ")} : absent des sources trouvées`);
    return `${t} [À VÉRIFIER : ${inconnus.join(", ")}]`;
  };
  const blocs = plan.blocs.map((b) => Object.fromEntries(Object.entries(b).map(([cle, v]) => [cle, Array.isArray(v) ? v.map(marquer) : marquer(v as string)])) as Bloc);
  return { ...plan, blocs, aVerifier };
}

/** Les champs de la collection `articles`. Toujours un brouillon, jamais « relu ». */
export function versArticle(plan: Plan, categorie: Categorie, origine: "ecrit" | "assiste") {
  const { titre, chapo, seo, blocs, sources } = plan;
  return {
    format: "article" as const,
    titre,
    chapo,
    categorie: plan.categorie ?? categorie,
    seo,
    corps: { root: texteRiche(blocs) } as never,
    sources: sources.map((s) => ({ ...s, consulteLe: new Date().toISOString() })),
    origine,
    relu: false,
    _status: "draft" as const,
    ...((plan.categorie ?? categorie) === "web" && { offreLiee: "sites-web" as const }),
  };
}
