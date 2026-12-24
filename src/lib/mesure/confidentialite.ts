const COURRIEL = /[^\s/?&=#]+(?:@|%40)[^\s/?&=#]+\.[a-z]{2,}/gi;
/** Numéro français ou international, avec ou sans séparateurs, y compris dans une adresse web. */
const TELEPHONE = /(?<![\w-])(?:(?:\+|00|%2B)[1-9]\d{0,2}(?:[\s.()-]|%20)*(?:\d(?:[\s.()-]|%20)*){7,12}|0[1-9](?:(?:[\s.-]|%20)*\d{2}){4})(?![\w-])/gi;

/** Tout ce qui suit « /espace » : un lien d'invitation est un secret. */
const ESPACE = /(\/espace)\/[^\s"']+/g;

/** Retire e-mails numéros de téléphone et adresses de l'espace client de tout ce qui part vers l'outil de mesure. */
export function nettoyer<T>(valeur: T): T {
  if (typeof valeur === "string") return valeur.replace(COURRIEL, "[retiré]").replace(TELEPHONE, "[retiré]").replace(ESPACE, "$1") as T;
  if (Array.isArray(valeur)) return valeur.map(nettoyer) as T;
  if (valeur && Object.getPrototypeOf(valeur) === Object.prototype) {
    return Object.fromEntries(Object.entries(valeur).map(([cle, v]) => [cle, nettoyer(v)])) as T;
  }
  return valeur;
}
