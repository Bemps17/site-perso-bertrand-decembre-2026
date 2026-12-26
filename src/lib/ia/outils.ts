import "server-only";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Payload } from "payload";
import { z } from "zod";
import { CONSIGNES } from "@/content/ia";
import { outilsArticles } from "./articles";
import { ECRITURE, LECTURE, brouillonPret, etat, numero as id, refusPhotos, texte, type Contexte } from "./commun";
import { outilsPhotos } from "./photos";
import { outilsTextes } from "./textes";

/** Tout ce que l'IA du propriétaire peut faire. Ce qui n'est pas écrit ici lui est fermé. */
export function serveurIA(payload: Payload, origine: string): McpServer {
  const serveur = new McpServer({ name: "mon-site", version: "1.1.0" }, { instructions: CONSIGNES });
  const contexte = { serveur, payload, origine };
  outilsRealisations(contexte);
  outilsArticles(contexte);
  outilsTextes(contexte);
  outilsPhotos(contexte);
  return serveur;
}

function outilsRealisations(contexte: Contexte) {
  const { serveur, payload } = contexte;

  serveur.registerTool("mes_realisations", { title: "Voir mes réalisations", description: "Liste des réalisations du site, brouillons compris.", annotations: LECTURE }, async () => {
    const { docs } = await payload.find({ collection: "realisations", draft: true, depth: 0, limit: 100 });
    return texte(JSON.stringify(docs.map((r) => ({ id: r.id, nom: r.nom, resume: r.resume, etat: etat(r._status), photos: r.captures }))));
  });

  serveur.registerTool("lire_une_realisation", { title: "Lire une réalisation", description: "Tous les textes d'une réalisation, dans sa dernière version.", inputSchema: { id }, annotations: LECTURE }, async ({ id }) => {
    const r = await payload.findByID({ collection: "realisations", id, draft: true, depth: 0, disableErrors: true });
    if (!r) return texte("Cette réalisation n'existe pas.", true);
    const { nom, resume, pourQui, probleme, reponse, type, formats, cadre, captures, _status } = r;
    return texte(JSON.stringify({ id, nom, resume, pourQui, probleme, reponse, type, formats, cadre, photos: captures, etat: etat(_status) }));
  });

  const champs = {
    nom: z.string().trim().min(1).max(60),
    resume: z.string().trim().min(1).max(90).describe("Une phrase, neuf mots environ"),
    pourQui: z.string().trim().min(1).max(240),
    probleme: z.string().trim().min(1).max(240).describe("Le besoin de départ"),
    reponse: z.string().trim().min(1).max(320).describe("Ce que ça fait"),
    type: z.enum(["site", "outil", "identite"]),
    formats: z.array(z.enum(["Site web", "Appli à installer", "Appli Android", "Identité visuelle"])).min(1),
    cadre: z.string().trim().min(1).max(90).describe("Projet personnel, projet client ou modèle de démonstration. À demander, jamais à supposer"),
    photos: z.array(id).max(30).describe("Numéros des photos, dans l'ordre. Il en faut deux pour publier"),
  };

  async function enregistrer({ photos, ...fiche }: Partial<z.infer<z.ZodObject<typeof champs>>>, id?: number) {
    const refus = await refusPhotos(payload, photos ?? []);
    if (refus) return texte(refus, true);
    const data = { ...fiche, ...(photos && { captures: photos }), _status: "draft" as const };
    // `draft: true` : la version en ligne, s'il y en a une, ne bouge pas.
    const doc = id
      ? await payload.update({ collection: "realisations", id, draft: true, data, depth: 0 })
      : await payload.create({ collection: "realisations", draft: true, data: data as never, depth: 0 });
    return brouillonPret(contexte, { ou: "realisations", id: doc.id, titre: doc.nom });
  }

  serveur.registerTool("preparer_une_realisation", { title: "Préparer une réalisation", description: "Crée une nouvelle réalisation, en brouillon.", inputSchema: champs, annotations: ECRITURE }, (fiche) => enregistrer(fiche));

  serveur.registerTool(
    "proposer_une_modification",
    { title: "Proposer une modification", description: "Prépare en brouillon le changement d'une réalisation. Ne donner que ce qui change. `photos` remplace toute la liste.", inputSchema: { id, ...z.object(champs).partial().shape }, annotations: ECRITURE },
    async ({ id, ...fiche }) => {
      if (!(await payload.findByID({ collection: "realisations", id, draft: true, depth: 0, disableErrors: true }))) return texte("Cette réalisation n'existe pas.", true);
      return enregistrer(fiche, id);
    },
  );
}
