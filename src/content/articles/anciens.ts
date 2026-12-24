import type { Bloc, Categorie, Source } from ".";
import donnees from "./anciens.json";

type Ancien = {
  slug: string;
  titre: string;
  chapo: string;
  categorie: Categorie;
  publieLe: string;
  image: { adresse: string; nom: string; alt: string };
  corps: Bloc[];
  description?: string;
  sources?: Source[];
};

/**
 * Les 13 articles du site de novembre 2026, repris à la demande de Bertrand (24 décembre 2026) avec leur texte et leur date.
 * Ils entrent dans l'administration en brouillon. Ce qu'il faut y vérifier est noté dans docs/BLOG.md.
 */
export const anciens = donnees as Ancien[];
