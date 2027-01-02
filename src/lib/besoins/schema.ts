import * as z from "zod/mini";
import { CHOIX, LIBRE_MAX, QUESTIONS } from "./valeurs";

export const TEXTE_MAX = 1000;
/** Une liste sans doublon, rangée dans l'ordre des cases : cocher A puis B, ou B puis A, donne la même réponse. */
const liste = <const T extends readonly [string, ...string[]]>(choix: T) =>
  z.pipe(z.array(z.enum(choix)).check(z.maxLength(choix.length)), z.transform((recus) => choix.filter((c) => (recus as string[]).includes(c)) as T[number][]));
const texte = z.string().check(z.maxLength(TEXTE_MAX));

/** Ce que le serveur accepte d'enregistrer. Tout autre champ est retiré. */
export const schemaReponses = z.object({
  but: liste(CHOIX.but),
  existant: liste(CHOIX.existant),
  frequence: liste(CHOIX.frequence),
  gestion: liste(CHOIX.gestion),
  rdv: liste(CHOIX.rdv),
  paiement: liste(CHOIX.paiement),
  produits: z.optional(z.object({ nombre: z.enum(CHOIX.produits), stock: z.boolean(), livraison: z.boolean() })),
  connexion: liste(CHOIX.connexion),
  donnees: liste(CHOIX.donnees),
  outils: z.object({ choix: liste(CHOIX.outils), texte }),
  temps: z.object({ choix: liste(CHOIX.temps), texte }),
  budget: z.object({ creation: z.enum(CHOIX.creation), parMois: z.enum(CHOIX.parMois) }),
  futur: z.object({ choix: liste(CHOIX.futur), texte }),
  libre: z.optional(z.string().check(z.maxLength(LIBRE_MAX))),
});
export const schemaQuestion = z.enum(QUESTIONS);
