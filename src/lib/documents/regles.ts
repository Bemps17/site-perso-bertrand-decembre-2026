import * as z from "zod/mini";
import { aMidi, jourDe } from "@/lib/clients/regles";

/**
 * Devis, factures et avoirs : calculs, contrôles et mentions, sans base ni écran.
 * Les montants sont des centimes entiers. Règles françaises et sources : docs/FACTURATION.md.
 */
export const SORTES = ["devis", "facture", "avoir"] as const;
export type Sorte = (typeof SORTES)[number];

/** Un devis attend une réponse, une facture attend un paiement. Un avoir est fini dès qu'il est émis. */
export const ETATS = ["brouillon", "emis", "accepte", "refuse", "paye", "annule"] as const;
export type Etat = (typeof ETATS)[number];

export const PARTS = ["tout", "acompte", "solde"] as const;
export type Part = (typeof PARTS)[number];

export const MOYENS = ["virement", "cheque", "especes", "carte"] as const;
export type Moyen = (typeof MOYENS)[number];

/** Au-delà, une petite entreprise doit passer par une plateforme agréée pour facturer un professionnel. */
export const FACTURE_ELECTRONIQUE = "2027-09-01";

export type Ligne = { nom: string; detail: string; quantite: number; prix: number };
export type Remise = { sorte: "euros" | "pourcent"; valeur: number };
export type Deduction = { numero: string; montant: number };
export type Contenu = {
  titre: string;
  lignes: Ligne[];
  remise: Remise;
  /** Devis : part demandée à la commande, en %. */
  acompte: number;
  /** Devis : jours de validité. Facture : jours pour payer. */
  jours: number;
  /** Devis : délai annoncé, en toutes lettres. */
  delai: string;
  /** Facture : jour de la prestation, « 2026-12-24 ». */
  realiseLe: string;
  commande: string;
  notes: string;
  /** Facture de solde : acomptes déjà facturés. Calculé, jamais saisi. */
  deductions: Deduction[];
};

export type Entreprise = {
  nom: string;
  siret: string;
  enCours: boolean;
  adresse: string;
  codePostal: string;
  ville: string;
  email: string;
  telephone: string;
  iban: string;
  bic: string;
  autresMentions: string;
};
export type Destinataire = { nom: string; interlocuteur: string; adresse: string; codePostal: string; ville: string; siret: string; email: string };

/** Ce qui est recopié à l'émission : changer d'adresse ensuite ne change pas les anciens documents. */
export type Fige = { emetteur: Entreprise; destinataire: Destinataire; mentions: string[]; reference: { numero: string; le: string } | null };

const arrondir = (n: number) => Math.round(n + Number.EPSILON);

/** La quantité a deux décimales au plus : en centièmes, le calcul reste entier. */
export const montantLigne = (l: Pick<Ligne, "quantite" | "prix">) => arrondir((Math.round(l.quantite * 100) * l.prix) / 100);

export type Totaux = { sousTotal: number; remise: number; total: number; deduit: number; net: number; acompte: number };

export function totaux({ lignes, remise, deductions, acompte }: Pick<Contenu, "lignes" | "remise" | "deductions" | "acompte">): Totaux {
  const sousTotal = lignes.reduce((s, l) => s + montantLigne(l), 0);
  const brute = remise.sorte === "euros" ? remise.valeur : arrondir((sousTotal * remise.valeur) / 100);
  const retenue = Math.min(Math.max(0, brute), sousTotal);
  const total = sousTotal - retenue;
  const deduit = deductions.reduce((s, d) => s + d.montant, 0);
  return { sousTotal, remise: retenue, total, deduit, net: total - deduit, acompte: arrondir((total * acompte) / 100) };
}

/** « 1 234,50 € », sans décimales pour un montant rond. */
export function euros(centimes: number, toujours = true): string {
  const decimales = toujours || centimes % 100 !== 0 ? 2 : 0;
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: decimales, maximumFractionDigits: decimales }).format(centimes / 100);
}

/** « 1 234,5 » donne 123450 ; null si ce n'est pas un montant. */
export function centimes(saisie: string): number | null {
  const m = /^(\d{1,7})(?:[.,](\d{1,2}))?$/.exec(saisie.replace(/[\s€]/g, ""));
  return m ? Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0")) : null;
}

/** Le dernier chiffre d'un SIRET contrôle les autres : une faute de frappe se voit. */
export function siretValide(siret: string): boolean {
  if (!/^\d{14}$/.test(siret)) return false;
  const somme = [...siret].reduce((s, c, i) => {
    const n = Number(c) * (i % 2 === 0 ? 2 : 1);
    return s + (n > 9 ? n - 9 : n);
  }, 0);
  return somme % 10 === 0;
}

const mot = (max: number) => z.string().check(z.trim(), z.maxLength(max));
const nombre = (max: number) => z.number().check(z.gte(0), z.lte(max));
const entier = (max: number) => z.int().check(z.gte(0), z.lte(max));

/** Ce que l'écran envoie. Les acomptes déduits n'en font pas partie : le serveur les recalcule. */
export const schemaContenu = z.object({
  titre: mot(160),
  lignes: z
    .array(
      z.object({
        nom: mot(160).check(z.minLength(1)),
        detail: mot(600),
        quantite: nombre(9999).check(z.refine((q) => q > 0 && Math.abs(q * 100 - Math.round(q * 100)) < 1e-6)),
        prix: entier(100_000_00),
      }),
    )
    .check(z.maxLength(40)),
  remise: z.object({ sorte: z.enum(["euros", "pourcent"]), valeur: entier(100_000_00) }).check(z.refine((r) => r.sorte === "euros" || r.valeur <= 100)),
  acompte: entier(100),
  jours: entier(365),
  delai: mot(300),
  realiseLe: z.union([z.literal(""), z.string().check(z.regex(/^20\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/))]),
  commande: mot(60),
  notes: mot(2000),
});
export type Saisie = z.infer<typeof schemaContenu>;

export type Manque = "titre" | "lignes" | "montant" | "realiseLe" | "client-adresse" | "nom" | "siret" | "adresse" | "contact";

/** Ce qui empêche encore de finaliser. Les premiers se corrigent dans le document, les autres sur la fiche ou dans les réglages. */
export function manques(sorte: Sorte, part: Part, contenu: Contenu, emetteur: Entreprise, client: Destinataire): Manque[] {
  const liste: Manque[] = [];
  if (!contenu.titre) liste.push("titre");
  if (contenu.lignes.length === 0) liste.push("lignes");
  else if (totaux(contenu).net <= 0) liste.push("montant");
  if (sorte === "facture" && part !== "acompte" && !contenu.realiseLe) liste.push("realiseLe");
  // L'adresse du client est obligatoire sur une facture ; sur un devis, elle peut attendre.
  if (sorte === "facture" && !(client.adresse && client.codePostal && client.ville)) liste.push("client-adresse");
  if (!emetteur.nom) liste.push("nom");
  if (!emetteur.enCours && !siretValide(emetteur.siret)) liste.push("siret");
  if (!(emetteur.adresse && emetteur.codePostal && emetteur.ville)) liste.push("adresse");
  if (!emetteur.email && !emetteur.telephone) liste.push("contact");
  return liste;
}

/** Mentions obligatoires, recopiées dans le document à l'émission (sources dans docs/FACTURATION.md). */
export function mentions(sorte: Sorte, emetteur: Entreprise): string[] {
  const liste = ["TVA non applicable, art. 293 B du CGI."];
  if (sorte === "facture")
    liste.push(
      "Nature de l’opération : prestation de services.",
      "Pas d’escompte en cas de paiement anticipé.",
      "En cas de retard de paiement, des pénalités sont dues sans rappel, au taux de refinancement de la Banque centrale européenne majoré de 10 points. Un professionnel doit aussi une indemnité de 40 € pour frais de recouvrement.",
    );
  if (emetteur.autresMentions) liste.push(emetteur.autresMentions);
  return liste;
}

export const PREFIXES: Record<Sorte, string> = { devis: "D", facture: "F", avoir: "A" };
export const numeroter = (sorte: Sorte, annee: string, rang: number) => `${PREFIXES[sorte]}-${annee}-${String(rang).padStart(3, "0")}`;

/** Dernier jour pour répondre à un devis ou payer une facture. */
export const limite = (depuis: Date, jours: number) => new Date(Date.parse(aMidi(jourDe(depuis))) + jours * 24 * 60 * 60 * 1000);

export const depassee = (le: Date | null, maintenant = new Date()) => le !== null && jourDe(le) < jourDe(maintenant);

export const siretLisible = (siret: string) => siret.replace(/^(\d{3})(\d{3})(\d{3})(\d{5})$/, "$1 $2 $3 $4");
export const ibanLisible = (iban: string) => iban.replace(/\s/g, "").toUpperCase().replace(/(.{4})(?=.)/g, "$1 ");
