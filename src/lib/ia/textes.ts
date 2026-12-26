import "server-only";
import { z } from "zod";
import type { Pages } from "./attente";
import { ECRITURE, LECTURE, brouillonPret, etat, ligne, texte, type Contexte } from "./commun";

const TITRES: Record<Pages, string> = { textes: "Textes de l’accueil", "a-propos": "Qui je suis", tarifs: "Tarifs" };

const prix = z.array(z.object({ nom: ligne(60), prix: ligne(24).describe("Par exemple « dès 750 € »"), pour: z.enum(["site", "appli", "identite", "aide"]) })).min(1).max(30);

// Les mêmes limites que dans l'administration (src/cms/globals). La mention de TVA n'y est pas : elle engage Bertrand.
const accueil = {
  premierEcran: z.object({ metier: ligne(60), suite: ligne(100) }).partial().optional().describe("L'arrivée, sous le nom"),
  bertrand: z.object({ titre: ligne(80), texte: ligne(600) }).partial().optional().describe("La présentation"),
  questions: z.object({ titre: ligne(80), liste: z.array(z.object({ question: ligne(120), reponse: ligne(500) })).min(1).max(10) }).partial().optional(),
  fin: z.object({ titre: ligne(80), texte: ligne(200) }).partial().optional().describe("Le bas de page"),
};
const presentation = {
  intro: ligne(160).optional(),
  suite: ligne(300).optional(),
  outils: ligne(300).optional(),
  etapes: z.array(z.object({ dates: ligne(40), titre: ligne(80), texte: ligne(220) })).min(1).max(15).optional().describe("Le parcours, du plus récent au plus ancien"),
};
const tarifs = { liste: prix.optional(), options: prix.optional(), resumeOptions: ligne(200).optional(), aPart: ligne(260).optional().describe("Ce qui se paie à part") };

type Objet = Record<string, unknown>;
const estObjet = (v: unknown): v is Objet => typeof v === "object" && v !== null && !Array.isArray(v);

/** Retire ce qui ne sert qu'à la base : numéros de ligne, dates, champs cachés. */
function propre(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(propre);
  if (!estObjet(v)) return v;
  const caches = ["id", "createdAt", "updatedAt", "globalType", "_status", "accueil", "accroche"];
  return Object.fromEntries(Object.entries(v).filter(([cle]) => !caches.includes(cle)).map(([cle, x]) => [cle, propre(x)]));
}

export function outilsTextes(contexte: Contexte) {
  const { serveur, payload } = contexte;

  serveur.registerTool("lire_les_textes_du_site", { title: "Lire les textes du site", description: "Textes de l'accueil, de « Qui je suis » et tarifs, dans leur dernière version.", annotations: LECTURE }, async () => {
    const pages = await Promise.all((Object.keys(TITRES) as Pages[]).map(async (slug) => {
      const page = await payload.findGlobal({ slug, draft: true, depth: 0 });
      return [slug, { etat: page._status === "draft" && page.updatedAt ? "un brouillon attend" : etat("published"), ...(propre(page) as Objet) }];
    }));
    return texte(JSON.stringify(Object.fromEntries(pages)));
  });

  async function proposer(slug: Pages, change: Objet) {
    const donnes = Object.entries(change).filter(([, v]) => v !== undefined);
    if (donnes.length === 0) return texte("Aucun changement donné.", true);
    const actuel = (await payload.findGlobal({ slug, draft: true, depth: 0 })) as unknown as Objet;
    // Un groupe donné en partie garde le reste de ses textes.
    const data = Object.fromEntries(donnes.map(([cle, v]) => [cle, estObjet(v) && estObjet(actuel[cle]) ? { ...actuel[cle], ...v } : v]));
    await payload.updateGlobal({ slug, draft: true, depth: 0, data: { ...data, _status: "draft" } as never });
    return brouillonPret(contexte, { ou: slug, titre: TITRES[slug] });
  }

  const consigne = "Prépare le changement en brouillon : le site ne bouge pas. Ne donner que ce qui change ; une liste donnée remplace toute la liste, donc lire les textes avant.";
  serveur.registerTool("proposer_textes_accueil", { title: "Proposer des textes pour l'accueil", description: consigne, inputSchema: accueil, annotations: ECRITURE }, (c) => proposer("textes", c));
  serveur.registerTool("proposer_qui_je_suis", { title: "Proposer un changement dans « Qui je suis »", description: consigne, inputSchema: presentation, annotations: ECRITURE }, (c) => proposer("a-propos", c));
  serveur.registerTool("proposer_tarifs", { title: "Proposer un changement de tarif", description: `${consigne} Seulement des prix donnés par la personne.`, inputSchema: tarifs, annotations: ECRITURE }, (c) => proposer("tarifs", c));
}
