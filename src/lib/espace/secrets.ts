import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

/** 256 bits au hasard : impossibles à deviner. Seule leur empreinte est gardée dans la base. */
export const nouveauJeton = () => randomBytes(32).toString("base64url");
export const empreinte = (jeton: string) => createHash("sha256").update(jeton).digest("base64url");

// Réglages conseillés par l'OWASP pour scrypt, écrits avec chaque empreinte pour pouvoir les durcir.
const REGLAGES = { N: 2 ** 17, r: 8, p: 1 };
const LONGUEUR = 32;

const calculer = (secret: string, sel: Buffer, { N, r, p }: typeof REGLAGES) =>
  new Promise<Buffer>((ok, rate) =>
    scrypt(secret.normalize("NFKC"), sel, LONGUEUR, { N, r, p, maxmem: 256 * N * r }, (erreur, cle) => (erreur ? rate(erreur) : ok(cle))),
  );

export async function chiffrer(motDePasse: string): Promise<string> {
  const sel = randomBytes(16);
  const cle = await calculer(motDePasse, sel, REGLAGES);
  return [REGLAGES.N, REGLAGES.r, REGLAGES.p, sel.toString("base64url"), cle.toString("base64url")].join("$");
}

/** Sans compte, le calcul se fait quand même : le temps de réponse ne dit pas si l'adresse existe. */
export async function verifier(motDePasse: string, garde: string | null | undefined): Promise<boolean> {
  const [N, r, p, sel, cle] = (garde ?? "").split("$");
  if (!sel || !cle) {
    await calculer(motDePasse, Buffer.alloc(16), REGLAGES);
    return false;
  }
  const attendu = Buffer.from(cle, "base64url");
  const obtenu = await calculer(motDePasse, Buffer.from(sel, "base64url"), { N: Number(N), r: Number(r), p: Number(p) });
  return obtenu.length === attendu.length && timingSafeEqual(obtenu, attendu);
}
