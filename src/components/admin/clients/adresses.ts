import { RECHERCHES, type Recherche } from "@/lib/clients/annuaire";
import { ONGLETS, type Tri } from "@/lib/clients/fiches";
import { ETAPES, METIERS } from "@/lib/clients/valeurs";

type Params = Record<string, unknown>;
const mot = (v: unknown, max = 100) => (typeof v === "string" ? v.trim().slice(0, max) : "") || undefined;
const page = (v: unknown) => Math.min(400, Math.max(1, Math.trunc(Number(v)) || 1));

export function lireTri(p: Params, defaut: Tri["onglet"]): Tri & { page: number } {
  return {
    onglet: ONGLETS.find((o) => o === p.onglet) ?? defaut,
    etape: ETAPES.find((e) => e === p.etape && e !== "gagne"),
    metier: METIERS.find((m) => m === p.metier),
    recherche: mot(p.q),
    page: page(p.page),
  };
}

const adresse = (chemin: string, valeurs: Record<string, string | number | undefined>) => {
  const params = new URLSearchParams();
  for (const [cle, valeur] of Object.entries(valeurs)) if (valeur !== undefined && valeur !== "") params.set(cle, String(valeur));
  return `${chemin}?${params}`;
};

export const versListe = ({ onglet, etape, metier, recherche, page: p }: Tri) =>
  adresse("/admin/clients", { onglet, etape, metier, q: recherche, page: p && p > 1 ? p : undefined });

export function lireRecherche(p: Params): Recherche {
  const metier = typeof p.metier === "string" && Object.hasOwn(RECHERCHES, p.metier) ? (p.metier as Recherche["metier"]) : undefined;
  return { metier, codePostal: mot(p.codePostal, 10)?.replace(/\s/g, ""), nom: mot(p.nom), page: page(p.page) };
}
export const versAnnuaire = (r: Recherche) => adresse("/admin/clients/annuaire", { ...r, page: r.page > 1 ? r.page : undefined });
