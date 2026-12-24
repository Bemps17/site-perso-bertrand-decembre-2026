const PARIS = "Europe/Paris";
const HEURE = 60 * 60 * 1000;

const jourParis = (date: Date) => new Intl.DateTimeFormat("fr-CA", { timeZone: PARIS }).format(date);

/** « 24 décembre 2027 ». */
export const jour = (date: Date) => new Intl.DateTimeFormat("fr-FR", { timeZone: PARIS, day: "numeric", month: "long", year: "numeric" }).format(date);

/** « aujourd’hui à 14:32 », « hier à 9:05 », « lundi 21 décembre à 18:00 ». */
export function quand(date: Date, maintenant = new Date()): string {
  const heure = new Intl.DateTimeFormat("fr-FR", { timeZone: PARIS, hour: "numeric", minute: "2-digit" }).format(date);
  const nomme: Record<string, string> = {
    [jourParis(new Date(maintenant.getTime() - 24 * HEURE))]: "hier",
    [jourParis(maintenant)]: "aujourd’hui",
    [jourParis(new Date(maintenant.getTime() + 24 * HEURE))]: "demain",
  };
  // Une demande d'une autre année sans son année tromperait.
  const autreAnnee = jourParis(date).slice(0, 4) !== jourParis(maintenant).slice(0, 4);
  const nom = nomme[jourParis(date)] ?? (autreAnnee ? `le ${jour(date)}` : new Intl.DateTimeFormat("fr-FR", { timeZone: PARIS, weekday: "long", day: "numeric", month: "long" }).format(date));
  return `${nom} à ${heure}`;
}

/** Le site promet un rappel sous 24 heures. */
export function delaiDeRappel(creeLe: Date, maintenant = new Date()): { texte: string; retard: boolean } {
  const limite = new Date(creeLe.getTime() + 24 * HEURE);
  const retard = limite <= maintenant;
  return { retard, texte: retard ? "Les 24 heures promises sont passées" : `À rappeler avant ${quand(limite, maintenant)}` };
}

/** « +33612345678 » devient « 06 12 34 56 78 ». Les numéros étrangers restent tels quels. */
export function numeroLisible(telephone: string): string {
  const francais = /^\+33([1-9]\d{8})$/.exec(telephone)?.[1];
  return francais ? `0${francais}`.replace(/(\d{2})(?=\d)/g, "$1 ") : telephone;
}
