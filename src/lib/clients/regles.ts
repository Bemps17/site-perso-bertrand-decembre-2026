import * as z from "zod/mini";
import { facultatif, telephone } from "@/lib/contact/schema";
import { DELAIS, METIERS, type Contact, type Delai, type Etape, type Metier } from "./valeurs";

const PARIS = "Europe/Paris";
const JOUR = 24 * 60 * 60 * 1000;

/** « 2026-12-24 », à l'heure de Paris. */
export const jourDe = (date: Date) => new Intl.DateTimeFormat("fr-CA", { timeZone: PARIS }).format(date);

/** Une échéance est un jour, pas une heure : midi évite qu'un changement de fuseau la décale. */
export const aMidi = (jour: string) => `${jour}T12:00:00.000Z`;

export const echeanceDans = (delai: Delai, maintenant = new Date()) => aMidi(jourDe(new Date(Date.parse(aMidi(jourDe(maintenant))) + DELAIS[delai] * JOUR)));

/** « aujourd’hui », « demain », « en retard de 3 jours », « lundi 4 janvier ». */
export function echeanceLisible(le: Date, maintenant = new Date()): { texte: string; retard: boolean } {
  const ecart = Math.round((Date.parse(aMidi(jourDe(le))) - Date.parse(aMidi(jourDe(maintenant)))) / JOUR);
  if (ecart < 0) return { texte: ecart === -1 ? "Prévu hier" : `En retard de ${-ecart} jours`, retard: true };
  if (ecart === 0) return { texte: "Aujourd’hui", retard: false };
  if (ecart === 1) return { texte: "Demain", retard: false };
  const autreAnnee = jourDe(le).slice(0, 4) !== jourDe(maintenant).slice(0, 4);
  const texte = new Intl.DateTimeFormat("fr-FR", { timeZone: PARIS, weekday: "long", day: "numeric", month: "long", ...(autreAnnee && { year: "numeric" }) }).format(le);
  return { texte: texte[0]!.toUpperCase() + texte.slice(1), retard: false };
}

/** L'étape avance seule après un échange, et ne recule jamais. Une note ne compte pas. */
export function etapeApres(etape: Etape, contact: Contact): Etape {
  if (contact === "note") return etape;
  if (contact === "rdv" && ["a-contacter", "contacte", "interesse"].includes(etape)) return "rdv";
  return etape === "a-contacter" ? "contacte" : etape;
}

/** Métier d'après le code d'activité, dans l'ancienne liste comme dans celle de 2025. */
export function metierDepuisNaf(naf: string | null | undefined): Metier | null {
  if (!naf) return null;
  const debuts: [Metier, RegExp][] = [
    ["batiment", /^(41|43|81\.3)/],
    ["commerce", /^(47|56|10\.71)/],
    ["hebergement", /^55/],
    ["loisirs", /^(77\.21|85\.51|93)/],
    ["bien-etre", /^(86|96|69\.1)/],
    ["association", /^94/],
    ["services", /^(45|49|68|69\.2|95)/],
  ];
  return debuts.find(([, debut]) => debut.test(naf))?.[0] ?? "autre";
}

const texte = (max: number) => facultatif(z.string().check(z.trim(), z.maxLength(max)));

const site = z.pipe(
  z.transform((v) => {
    const saisie = String(v).trim();
    const adresse = URL.parse(/^https?:\/\//i.test(saisie) ? saisie : `https://${saisie}`);
    return adresse && /^https?:$/.test(adresse.protocol) && /\.[a-z]{2,}$/i.test(adresse.hostname) ? adresse.href : null;
  }),
  z.string().check(z.maxLength(300)),
);
const chiffres = (longueur: number) =>
  z.pipe(z.transform((v) => String(v).replace(/[\s.]/g, "")), z.string().check(z.regex(new RegExp(`^\\d{${longueur}}$`))));

/** Une fiche saisie, importée ou venue de l'annuaire passe par les mêmes règles. */
export const schemaFiche = z.object({
  nom: z.string().check(z.trim(), z.minLength(1), z.maxLength(160)),
  interlocuteur: texte(120),
  telephone: facultatif(telephone),
  email: facultatif(z.pipe(z.transform((v) => String(v).trim().toLowerCase()), z.email().check(z.maxLength(200)))),
  site: facultatif(site),
  adresse: texte(200),
  codePostal: facultatif(chiffres(5)),
  ville: texte(100),
  siret: facultatif(chiffres(14)),
  metier: facultatif(z.enum(METIERS)),
  notes: texte(5000),
});
export type Fiche = z.infer<typeof schemaFiche>;
export type ChampFiche = keyof Fiche;
export const CHAMPS = Object.keys(schemaFiche.shape) as ChampFiche[];

export type LectureFiche = { ok: true; fiche: Fiche } | { ok: false; champs: ChampFiche[] };

export function lireFiche(saisie: Record<string, unknown>): LectureFiche {
  const lecture = schemaFiche.safeParse(Object.fromEntries(CHAMPS.map((c) => [c, saisie[c]])));
  if (lecture.success) return { ok: true, fiche: lecture.data };
  return { ok: false, champs: [...new Set(lecture.error.issues.map((i) => i.path[0] as ChampFiche))] };
}

/** Pour la base, un champ vidé doit s'effacer, pas rester à son ancienne valeur. */
export const pourLaBase = (fiche: Fiche) => Object.fromEntries(CHAMPS.map((c) => [c, fiche[c] ?? null])) as { nom: string } & { [C in Exclude<ChampFiche, "nom">]: NonNullable<Fiche[C]> | null };
