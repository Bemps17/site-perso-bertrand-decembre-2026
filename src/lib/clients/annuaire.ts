import { jourDe, metierDepuisNaf } from "./regles";
import type { Metier } from "./valeurs";

/**
 * Annuaire officiel (API Recherche d'entreprises, gratuite, sans clé). Il ne donne ni téléphone ni e-mail.
 * Les codes d'activité changent dans la base Sirene dans la nuit du 5 au 6 janvier 2027 : chaque métier porte les deux.
 * Correspondances : table de l'Insee, reprise par cartegie.com et opcodirect.fr, lues le 24 décembre 2026.
 */
export const ANNUAIRE_ADRESSE = "https://recherche-entreprises.api.gouv.fr/search";
const BASCULE = "2027-01-06";

export const RECHERCHES = {
  boulanger: { nom: "Boulangerie", avant: "10.71C", apres: "10.71H" },
  camping: { nom: "Camping", avant: "55.30Z", apres: "55.30Y" },
  bar: { nom: "Café, bar", avant: "56.30Z", apres: "56.30Y" },
  coiffeur: { nom: "Coiffeur", avant: "96.02A", apres: "96.21G,96.21H" },
  couvreur: { nom: "Couvreur", avant: "43.91B", apres: "43.41H" },
  electricien: { nom: "Électricien", avant: "43.21A", apres: "43.21G" },
  fleuriste: { nom: "Fleuriste, animalerie", avant: "47.76Z", apres: "47.76Y" },
  garage: { nom: "Garage", avant: "45.20A", apres: "95.31G" },
  gite: { nom: "Gîte, location de vacances", avant: "55.20Z", apres: "55.20Y" },
  hotel: { nom: "Hôtel", avant: "55.10Z", apres: "55.10Y" },
  immobilier: { nom: "Agence immobilière", avant: "68.31Z", apres: "68.31Y" },
  avocat: { nom: "Avocat, notaire", avant: "69.10Z", apres: "69.10Y" },
  vetements: { nom: "Magasin de vêtements", avant: "47.71Z", apres: "47.71Y" },
  macon: { nom: "Maçon", avant: "43.99C", apres: "43.91Y,43.99H" },
  menuisier: { nom: "Menuisier", avant: "43.32A", apres: "43.32G" },
  paysagiste: { nom: "Paysagiste", avant: "81.30Z", apres: "81.30Y" },
  peintre: { nom: "Peintre, vitrier", avant: "43.34Z", apres: "43.34G,43.34H" },
  plombier: { nom: "Plombier", avant: "43.22A", apres: "43.22G" },
  restaurant: { nom: "Restaurant", avant: "56.10A", apres: "56.11G" },
  "salle-de-sport": { nom: "Salle de sport", avant: "93.13Z", apres: "93.13Y" },
} as const;
export type Recherche = { metier?: keyof typeof RECHERCHES; codePostal?: string; nom?: string; page: number };

export type Entreprise = {
  siret: string;
  nom: string;
  adresse: string | null;
  codePostal: string | null;
  ville: string | null;
  naf: string | null;
  metier: Metier | null;
  recente: boolean;
  /** Opposition à la prospection déclarée au registre (article R.123-320 du Code de commerce) : on ne la contacte pas. */
  refus: boolean;
};
export type Reponse = { ok: true; entreprises: Entreprise[]; total: number; pages: number } | { ok: false };

const mot = (v: unknown) => (typeof v === "string" && v.trim() && v !== "[ND]" ? v.trim() : null);
const SIX_MOIS = 183 * 24 * 60 * 60 * 1000;

function lireEntreprise(brut: unknown, maintenant: Date): Entreprise | null {
  const e = (brut ?? {}) as Record<string, unknown>;
  const siege = (e.siege ?? {}) as Record<string, unknown>;
  const siret = mot(siege.siret);
  const nom = mot(e.nom_complet) ?? mot(e.nom_raison_sociale);
  if (!siret || !/^\d{14}$/.test(siret) || !nom) return null;
  const naf = mot(e.activite_principale);
  const creee = mot(e.date_creation);
  const rue = [siege.numero_voie, siege.indice_repetition, siege.type_voie, siege.libelle_voie].map(mot).filter(Boolean).join(" ");
  const codePostal = mot(siege.code_postal);
  return {
    siret,
    nom: nom.slice(0, 160),
    adresse: rue.slice(0, 200) || null,
    codePostal: codePostal && /^\d{5}$/.test(codePostal) ? codePostal : null,
    ville: mot(siege.libelle_commune)?.slice(0, 100) ?? null,
    naf: naf?.slice(0, 10) ?? null,
    metier: metierDepuisNaf(naf),
    recente: creee !== null && Date.parse(creee) > maintenant.getTime() - SIX_MOIS,
    refus: e.opposition_diffusion_commerciale === true,
  };
}

export async function chercherEntreprises(r: Recherche, appeler: typeof fetch = fetch, maintenant = new Date()): Promise<Reponse> {
  const demander = async (code?: string) => {
    const params = new URLSearchParams({ etat_administratif: "A", per_page: "25", page: String(r.page) });
    if (code) params.set("activite_principale", code);
    if (r.codePostal) params.set("code_postal", r.codePostal);
    if (r.nom) params.set("q", r.nom);
    return appeler(`${ANNUAIRE_ADRESSE}?${params}`, { headers: { Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(8000) });
  };
  try {
    const metier = r.metier && RECHERCHES[r.metier];
    const codes = metier ? [metier.avant, metier.apres] : [undefined];
    if (jourDe(maintenant) >= BASCULE) codes.reverse();
    let reponse = await demander(codes[0]);
    // La bascule peut glisser de quelques jours : un code refusé laisse sa chance à l'autre.
    if (reponse.status === 400 && codes.length > 1) reponse = await demander(codes[1]);
    if (!reponse.ok) return { ok: false };
    const { results, total_results, total_pages } = (await reponse.json()) as Record<string, unknown>;
    if (!Array.isArray(results)) return { ok: false };
    return {
      ok: true,
      entreprises: results.map((e) => lireEntreprise(e, maintenant)).filter((e) => e !== null),
      total: Number(total_results) || 0,
      pages: Number(total_pages) || 1,
    };
  } catch {
    return { ok: false };
  }
}
