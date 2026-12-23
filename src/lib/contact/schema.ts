import * as z from "zod/mini";
import { CRENEAUX, EMPLACEMENTS } from "./valeurs";

/** Écrit un numéro au format international : « 06 12 34 56 78 » devient « +33612345678 ». */
export function normaliserTelephone(saisie: string): string {
  const compact = saisie.replace(/\(0\)/g, "").replace(/[\s.\-()/]/g, "").replace(/^00/, "+");
  return compact.replace(/^0(?=[1-9]\d{8}$)/, "+33").replace(/^\+330(?=[1-9]\d{8}$)/, "+33");
}

const telephone = z.pipe(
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
