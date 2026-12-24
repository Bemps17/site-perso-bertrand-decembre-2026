import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/*
 * Codes à six chiffres des applis d'authentification (TOTP, RFC 6238) et codes de secours.
 * Le calcul tient en quelques lignes avec le module `crypto` de Node : pas de bibliothèque à surveiller.
 */
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const PERIODE = 30;

export function enBase32(octets: Uint8Array): string {
  let bits = 0;
  let valeur = 0;
  let sortie = "";
  for (const octet of octets) {
    valeur = (valeur << 8) | octet;
    bits += 8;
    while (bits >= 5) {
      sortie += ALPHABET[(valeur >>> (bits - 5)) & 31];
      bits -= 5;
    }
    valeur &= (1 << bits) - 1;
  }
  return bits > 0 ? sortie + ALPHABET[(valeur << (5 - bits)) & 31] : sortie;
}

function depuisBase32(texte: string): Buffer {
  const octets: number[] = [];
  let bits = 0;
  let valeur = 0;
  for (const lettre of texte) {
    valeur = (valeur << 5) | ALPHABET.indexOf(lettre);
    bits += 5;
    if (bits >= 8) {
      octets.push((valeur >>> (bits - 8)) & 255);
      bits -= 8;
    }
    valeur &= (1 << bits) - 1;
  }
  return Buffer.from(octets);
}

/** 160 bits, la longueur conseillée par la norme. */
export const nouveauSecret = () => enBase32(randomBytes(20));

export function codeDuPas(secret: string, pas: number): string {
  const compteur = Buffer.alloc(8);
  compteur.writeBigUInt64BE(BigInt(pas));
  const empreinte = createHmac("sha1", depuisBase32(secret)).update(compteur).digest();
  const debut = empreinte[empreinte.length - 1]! & 15;
  return String((empreinte.readUInt32BE(debut) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

const pareils = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Rend le numéro de la période du code, ou `undefined`. Une période de marge : les horloges ne sont jamais parfaitement à l'heure. */
export function pasDuCode(secret: string, code: string, maintenant = Date.now()): number | undefined {
  if (!/^\d{6}$/.test(code)) return undefined;
  const actuel = Math.floor(maintenant / 1000 / PERIODE);
  return [actuel, actuel - 1, actuel + 1].find((pas) => pareils(codeDuPas(secret, pas), code));
}

export function adresseAppli(secret: string, compte: string, site = "Mon site"): string {
  return `otpauth://totp/${encodeURIComponent(site)}:${encodeURIComponent(compte)}?secret=${secret}&issuer=${encodeURIComponent(site)}`;
}

/** Huit codes de 50 bits : impossibles à deviner, donc une empreinte simple avec la clé du site suffit pour les garder. */
export const nouveauxCodesDeSecours = () =>
  Array.from({ length: 8 }, () => {
    const texte = enBase32(randomBytes(7)).slice(0, 10);
    return `${texte.slice(0, 5)}-${texte.slice(5)}`;
  });

export const empreinteCode = (code: string, cle: string) =>
  createHmac("sha256", cle).update(`secours:${code.toUpperCase().replace(/[^A-Z2-7]/g, "")}`).digest("hex");
