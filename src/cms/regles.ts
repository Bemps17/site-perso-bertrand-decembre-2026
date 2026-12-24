/** Règles du mot de passe, partagées entre l'écran (réponse immédiate) et le serveur (qui a le dernier mot). */
export const LONGUEUR_MIN = 12;

const TROP_COURANTS = ["motdepasse", "password", "azerty", "qwerty", "123456", "654321", "admin", "bonjour", "soleil", "doudou", "loulou", "jetaime", "iloveyou"];

const simplifier = (texte: string) =>
  texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]/g, "");

export type Regles = { longueur: boolean; original: boolean };

/** Longueur avant tout : pas de majuscule ni de symbole imposés, qui donnent des mots de passe faibles et vite oubliés. */
export function reglesMotDePasse(motDePasse: string, email = "", nom = ""): Regles {
  const brut = simplifier(motDePasse);
  const interdits = [...TROP_COURANTS, simplifier(email.split("@")[0] ?? ""), simplifier(nom)].filter((mot) => mot.length >= 4);
  // Ce qui reste une fois les mots devinables retirés doit suffire à lui seul.
  const reste = interdits.reduce((texte, mot) => texte.replaceAll(mot, ""), brut);
  const devinable = reste !== brut && reste.length < 8;
  return {
    longueur: [...motDePasse].length >= LONGUEUR_MIN,
    original: motDePasse.length > 0 && !devinable && new Set(motDePasse).size >= 5,
  };
}
