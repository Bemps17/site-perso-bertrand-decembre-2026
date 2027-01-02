import { centimes } from "@/lib/documents/regles";
import { OPTIONS, SOLUTIONS, type Catalogue, type Code, type Cout, type Taxe } from "./valeurs";

export const CODES = [...SOLUTIONS, ...OPTIONS, "DOMAINE"] as const;
export type CodePrix = Code | "DOMAINE";
type Ligne = { outils: string; releveLe: string; couts: Pick<Cout, "premiereAnnee" | "suivantes" | "taxe" | "note">[]; tarifs: (number | null)[] };
/** Ce que Bertrand change dans l'administration. Le reste (noms, explications, limites) vient de src/content. */
export type Prix = { lignes: Partial<Record<CodePrix, Ligne>>; retouches: number; /** Absent des prix enregistrés avant le pack. */ pack?: number | null };

export function fiche(c: Catalogue, code: CodePrix) {
  if (code === "DOMAINE") return { nom: c.domaine.nom, outils: null, couts: [c.domaine] as readonly Cout[], tarifs: [], releveLe: c.domaine.releveLe };
  return { ...c.solutions, ...c.options }[code];
}

/** Le catalogue de départ, avec les prix enregistrés par-dessus. Une ligne ajoutée depuis garde sa valeur de départ. */
export function appliquer(depart: Catalogue, prix: Prix | null): Catalogue {
  if (!prix) return depart;
  const changer = <T extends { outils: string; couts: readonly Cout[]; tarifs: Catalogue["solutions"]["BOUTIQUE"]["tarifs"]; releveLe: string }>(code: Code, base: T): T => {
    const l = prix.lignes[code];
    if (!l) return base;
    return {
      ...base,
      outils: l.outils,
      releveLe: l.releveLe,
      couts: base.couts.map((c, i) => ({ ...c, ...l.couts[i] })),
      tarifs: base.tarifs.map((t, i) => (i in l.tarifs ? { ...t, prix: l.tarifs[i]! } : t)),
    };
  };
  const tous = <C extends Code, T extends Parameters<typeof changer>[1]>(r: Record<C, T>) =>
    Object.fromEntries((Object.entries(r) as [C, T][]).map(([code, v]) => [code, changer(code, v)])) as Record<C, T>;
  const d = prix.lignes.DOMAINE;
  return {
    solutions: tous(depart.solutions),
    options: tous(depart.options),
    domaine: d ? { ...depart.domaine, ...d.couts[0], releveLe: d.releveLe } : depart.domaine,
    pack: { ...depart.pack, parMois: prix.pack === undefined ? depart.pack.parMois : prix.pack },
    retouches: prix.retouches,
  };
}

/** Un champ vide veut dire « à chiffrer » ou « à vérifier ». */
export const montant = (saisie: string): number | null | undefined => (saisie.trim() === "" ? null : (centimes(saisie) ?? undefined));
export const vraiJour = (j: string) => /^20\d{2}-\d{2}-\d{2}$/.test(j) && !Number.isNaN(Date.parse(j)) && new Date(j).toISOString().startsWith(j);

/** Lit le formulaire du catalogue. En cas de faute, rend le nom des champs à corriger. */
export function lirePrix(depart: Catalogue, champs: Record<string, string>, aujourdhui: string): { prix: Prix } | { fautes: string[] } {
  const fautes: string[] = [];
  const mot = (nom: string) => (champs[nom] ?? "").trim().slice(0, 200);
  const somme = (nom: string) => {
    const lu = montant(champs[nom] ?? "");
    if (lu === undefined) fautes.push(nom);
    return lu ?? null;
  };
  const lignes: Prix["lignes"] = {};
  for (const code of CODES) {
    const base = fiche(depart, code);
    const releveLe = mot(`${code}.releve`);
    if (!vraiJour(releveLe) || releveLe > aujourdhui) fautes.push(`${code}.releve`);
    if (base.outils !== null && !mot(`${code}.outils`)) fautes.push(`${code}.outils`);
    lignes[code] = {
      outils: mot(`${code}.outils`),
      releveLe,
      couts: base.couts.map((_, i) => {
        const nom = `${code}.cout.${i}`;
        const premiereAnnee = somme(`${nom}.premiere`);
        const suivantes = somme(`${nom}.suivantes`);
        const taxe = (["TTC", "HT"] as Taxe[]).find((t) => t === champs[`${nom}.taxe`]) ?? null;
        // Sans « TTC » ni « HT », un montant ne peut pas entrer dans un total.
        if ((premiereAnnee || suivantes) && !taxe) fautes.push(`${nom}.taxe`);
        return { premiereAnnee, suivantes, taxe, note: mot(`${nom}.note`) };
      }),
      tarifs: base.tarifs.map((_, i) => somme(`${code}.tarif.${i}`)),
    };
  }
  const retouches = montant(champs.retouches ?? "");
  if (typeof retouches !== "number") fautes.push("retouches");
  const pack = somme("pack");
  return fautes.length > 0 ? { fautes } : { prix: { lignes, pack, retouches: retouches as number } };
}
