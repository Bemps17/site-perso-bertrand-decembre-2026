import type { NomIcone } from "./icone";

type Entree = { href: string; texte: string; icone: NomIcone; court?: string };

/** Les endroits où l'on revient souvent : barre du bas sur téléphone, colonne sur ordinateur. */
export const ENTREES: readonly Entree[] = [
  { href: "/admin", texte: "Accueil", icone: "accueil" },
  { href: "/admin/demandes", texte: "Demandes", icone: "demandes" },
  { href: "/admin/clients", texte: "Clients", icone: "clients" },
  { href: "/admin/documents", texte: "Devis et factures", court: "Devis", icone: "devis" },
];

/** Derrière les trois points sur téléphone, à la suite sur ordinateur. */
export const PLUS: readonly Entree[] = [
  { href: "/admin/besoins", texte: "Besoins", icone: "besoins" },
  { href: "/admin/visites", texte: "Visites", icone: "visites" },
  { href: "/admin/collections/realisations", texte: "Réalisations", icone: "realisations" },
  { href: "/admin/globals/textes", texte: "Textes", icone: "textes" },
  { href: "/admin/collections/articles", texte: "Blog", icone: "blog" },
  { href: "/admin/globals/a-propos", texte: "À propos", icone: "parcours" },
  { href: "/admin/globals/tarifs", texte: "Tarifs", icone: "tarifs" },
  { href: "/admin/collections/images", texte: "Images", icone: "images" },
  { href: "/admin/account", texte: "Mon compte", icone: "compte" },
  { href: "/admin/securite", texte: "Sécurité", icone: "securite" },
  { href: "/admin/versions", texte: "Versions", icone: "versions" },
];

export const SITE: Entree = { href: "/", texte: "Voir le site", icone: "site" };
export const SORTIE: Entree = { href: "/admin/logout", texte: "Se déconnecter", icone: "sortie" };

export function estIci(chemin: string, href: string): boolean {
  return href === "/admin" ? chemin === href : chemin === href || chemin.startsWith(`${href}/`);
}
