import "server-only";
import type { Payload } from "payload";
import { z } from "zod";
import { CATEGORIES, JOURNAL, type Categorie, type Noeud } from "@/content/articles";
import { adresseLibre } from "@/lib/redaction/adresse-libre";
import { PAGES } from "@/lib/redaction/consignes";
import { garderLiens, lirePlan, signalerChiffres, versArticle } from "@/lib/redaction/plan";
import { ECRITURE, LECTURE, brouillonPret, etat, ligne, numero, refusPhotos, texte, type Contexte } from "./commun";
import { versBlocs } from "./blocs";

const RUBRIQUES = Object.keys(CATEGORIES).filter((c) => c !== JOURNAL) as [Categorie, ...Categorie[]];

const blocs = z
  .array(z.object({ type: z.enum(["p", "h2", "h3", "ul", "ol", "citation", "encadre"]), texte: z.string().trim().max(4000).optional(), elements: z.array(z.string().trim().min(1).max(600)).max(30).optional().describe("Les lignes d'une liste ul ou ol") }))
  .min(1)
  .max(80)
  .describe("Le texte, dans l'ordre. **gras** et [mots](adresse) sont permis");

const champsArticle = {
  titre: ligne(70),
  chapo: ligne(220).describe("Une ou deux phrases qui répondent déjà à la question"),
  categorie: z.enum(RUBRIQUES).describe(RUBRIQUES.map((c) => `${c} : ${CATEGORIES[c].nom}`).join(", ")),
  blocs,
  sources: z.array(z.object({ titre: ligne(160), adresse: z.url({ protocol: /^https$/ }) })).max(15).describe("Les pages vraiment lues. Un chiffre sans source est refusé"),
  couverture: numero.optional().describe("Numéro de l'image du haut"),
};
const champsJournal = {
  titre: ligne(70),
  chapo: ligne(220).describe("La légende, affichée sous les photos"),
  blocs: blocs.describe("Le récit, à la première personne, avec les mots de la personne. Quelques paragraphes suffisent"),
  photos: z.array(numero).min(1).max(20).describe("Numéros des photos, dans l'ordre"),
};
type Champs = Partial<z.infer<z.ZodObject<typeof champsArticle>> & z.infer<z.ZodObject<typeof champsJournal>>>;

/** Vérifie et met en forme. Rend une phrase quand quelque chose ne va pas. */
async function mettreEnForme(payload: Payload, champs: Champs & { titre: string; chapo: string; blocs: z.infer<typeof blocs> }, categorie: Categorie) {
  const refus = await refusPhotos(payload, [...(champs.photos ?? []), ...(champs.couverture ? [champs.couverture] : [])]);
  if (refus) return refus;
  const lu = lirePlan(JSON.stringify({ ...champs, categorie }));
  if (!lu) return "Le texte est vide.";
  const plan = garderLiens(lu, [...Object.keys(PAGES), ...lu.sources.map((s) => s.adresse)]);
  // Une journée racontée par son auteur n'a pas de source ; un article, si.
  if (categorie !== JOURNAL && plan.sources.length === 0) {
    const { aVerifier } = signalerChiffres({ ...plan, aVerifier: [] }, "");
    if (aVerifier.length) return `Des chiffres n'ont pas de source : ${aVerifier.map((a) => a.split(" : ")[0]).join(", ")}. Donnez la page où vous les avez lus, ou retirez-les.`;
  }
  return versArticle(plan, categorie, "assiste");
}

const contientImage = (n: Noeud): boolean => n.type === "upload" || (n.children ?? []).some(contientImage);

export function outilsArticles(contexte: Contexte) {
  const { serveur, payload } = contexte;

  serveur.registerTool("mes_articles", { title: "Voir mon blog", description: "Liste des articles, des liens et des journées du journal, brouillons compris.", annotations: LECTURE }, async () => {
    const { docs } = await payload.find({ collection: "articles", draft: true, depth: 0, limit: 200, sort: "-updatedAt", select: { titre: true, categorie: true, format: true, _status: true, publieLe: true } });
    return texte(JSON.stringify(docs.map((a) => ({ id: a.id, titre: a.titre, rubrique: a.categorie && CATEGORIES[a.categorie].nom, sorte: a.format, etat: etat(a._status), publieLe: a.publieLe?.slice(0, 10) }))));
  });

  const lire = (id: number) => payload.findByID({ collection: "articles", id, draft: true, depth: 0, disableErrors: true });

  serveur.registerTool("lire_un_article", { title: "Lire un article", description: "Le texte entier d'un article ou d'une journée du journal, dans sa dernière version.", inputSchema: { id: numero }, annotations: LECTURE }, async ({ id }) => {
    const a = await lire(id);
    if (!a) return texte("Cet article n'existe pas.", true);
    return texte(JSON.stringify({ id, titre: a.titre, chapo: a.chapo, categorie: a.categorie, blocs: a.corps ? versBlocs(a.corps.root as Noeud) : [], sources: (a.sources ?? []).map(({ titre, adresse }) => ({ titre, adresse })), couverture: a.couverture, photos: a.photos, etat: etat(a._status) }));
  });

  async function creer(champs: Parameters<typeof mettreEnForme>[1], categorie: Categorie) {
    const fiche = await mettreEnForme(payload, champs, categorie);
    if (typeof fiche === "string") return texte(fiche, true);
    const slug = await adresseLibre(payload, fiche.titre);
    const { id } = await payload.create({ collection: "articles", draft: true, depth: 0, data: { ...fiche, slug, couverture: champs.couverture, photos: champs.photos } });
    return brouillonPret(contexte, { ou: "articles", id, titre: fiche.titre });
  }

  serveur.registerTool("preparer_un_article", { title: "Préparer un article de blog", description: "Crée un article de blog, en brouillon.", inputSchema: champsArticle, annotations: ECRITURE }, (champs) => creer(champs, champs.categorie));
  serveur.registerTool(
    "preparer_une_journee",
    { title: "Préparer une journée du journal", description: "Crée une page du journal en photos, en brouillon : balade, rencontre, projet en cours. C'est l'espace personnel du site, dans le blog.", inputSchema: champsJournal, annotations: ECRITURE },
    (champs) => creer(champs, JOURNAL),
  );

  serveur.registerTool(
    "modifier_un_article",
    {
      title: "Proposer un changement dans le blog",
      description: "Prépare en brouillon le changement d'un article ou d'une journée. Ne donner que ce qui change. `blocs`, `sources` et `photos` remplacent toute la liste : lire l'article avant.",
      inputSchema: { id: numero, ...z.object({ ...champsArticle, ...champsJournal }).omit({ categorie: true }).partial().shape },
      annotations: ECRITURE,
    },
    async ({ id, ...change }) => {
      const a = await lire(id);
      if (!a) return texte("Cet article n'existe pas.", true);
      if (a.format === "lien") return texte("C'est un lien vers un autre site : il se change dans l'administration.", true);
      const racine = a.corps?.root as Noeud | undefined;
      if (change.blocs && racine && contientImage(racine)) return texte("Ce texte contient des images : il se change dans l'administration, sinon elles seraient perdues.", true);
      const categorie = a.categorie ?? "web";
      const fiche = await mettreEnForme(payload, {
        ...change,
        titre: change.titre ?? a.titre,
        chapo: change.chapo ?? a.chapo,
        blocs: change.blocs ?? [{ type: "p", texte: "-" }],
        sources: change.sources ?? (a.sources ?? []).map(({ titre, adresse }) => ({ titre, adresse })),
      }, categorie);
      if (typeof fiche === "string") return texte(fiche, true);
      const { titre, chapo, corps, sources } = fiche;
      // `draft: true` : la version en ligne ne bouge pas. « Relu » se décoche, pour que Bertrand relise.
      await payload.update({
        collection: "articles",
        id,
        draft: true,
        depth: 0,
        data: {
          ...(change.titre && { titre }),
          ...(change.chapo && { chapo }),
          ...(change.blocs && { corps }),
          ...(change.sources && { sources }),
          ...(change.couverture && { couverture: change.couverture }),
          ...(change.photos && { photos: change.photos }),
          relu: false,
          _status: "draft",
        },
      });
      return brouillonPret(contexte, { ou: "articles", id, titre });
    },
  );
}

