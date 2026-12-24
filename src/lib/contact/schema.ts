import * as z from "zod/mini";
import { BUDGETS, CRENEAUX, ECHEANCES, EMPLACEMENTS, FONCTIONS, TAILLES, TYPES_PROJET } from "./valeurs";

/** Écrit un numéro au format international : « 06 12 34 56 78 » devient « +33612345678 ». */
export function normaliserTelephone(saisie: string): string {
  const compact = saisie.replace(/\(0\)/g, "").replace(/[\s.\-()/]/g, "").replace(/^00/, "+");
  return compact.replace(/^0(?=[1-9]\d{8}$)/, "+33").replace(/^\+330(?=[1-9]\d{8}$)/, "+33");
}

export const telephone = z.pipe(
  z.pipe(z.string().check(z.maxLength(40)), z.transform(normaliserTelephone)),
  // Un numéro français a neuf chiffres après +33 ; ailleurs, de 8 à 15 chiffres.
  z.string().check(z.regex(/^\+(?:33[1-9]\d{8}|(?!33)[1-9]\d{7,14})$/)),
);

/** Même règle dans le navigateur et sur le serveur. */
export const schemaRappel = z.object({
  telephone,
  creneau: z.optional(z.enum(CRENEAUX)),
  emplacement: z.enum(EMPLACEMENTS),
});

export type Rappel = z.infer<typeof schemaRappel>;

const texte = (maximum: number) => z.string().check(z.trim(), z.minLength(1), z.maxLength(maximum));

/** Un champ laissé vide compte comme absent. */
export const facultatif = <T extends z.ZodMiniType>(schema: T) =>
  z.pipe(
    z.transform((v) => (typeof v === "string" && v.trim() === "" ? undefined : v)),
    z.optional(schema),
  );

export const schemaDevis = z
  .object({
    typeProjet: z.enum(TYPES_PROJET),
    besoin: texte(2000),
    echeance: z.optional(z.enum(ECHEANCES)),
    taille: z.optional(z.enum(TAILLES)),
    fonctions: z.optional(z.array(z.enum(FONCTIONS)).check(z.maxLength(FONCTIONS.length))),
    siteActuel: facultatif(texte(200)),
    budget: z.optional(z.enum(BUDGETS)),
    entreprise: facultatif(texte(160)),
    nom: texte(100),
    telephone: facultatif(telephone),
    email: facultatif(z.email().check(z.maxLength(200))),
  })
  .check(z.refine((d) => Boolean(d.telephone || d.email), { path: ["reponse"] }));

export type Devis = z.infer<typeof schemaDevis>;
