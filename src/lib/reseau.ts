import { isIPv6 } from "node:net";

/**
 * Ce qui compte comme « une même connexion » dans les limites d'essais.
 * En IPv6, une box reçoit des milliards d'adresses : seule la première moitié (/64) la désigne.
 */
export function reseau(ip: string): string {
  if (!isIPv6(ip)) return ip;
  const v4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)?.[1];
  if (v4) return v4;
  const [debut = "", fin] = ip.split("%")[0]!.toLowerCase().split("::");
  const groupes = (t: string) => (t ? t.split(":") : []);
  const avant = groupes(debut);
  const apres = groupes(fin ?? "");
  // Une adresse IPv4 à la fin compte pour deux groupes.
  const taille = apres.length + (apres.at(-1)?.includes(".") ? 1 : 0);
  const zeros = fin === undefined ? 0 : Math.max(0, 8 - avant.length - taille);
  return [...avant, ...Array<string>(zeros).fill("0"), ...apres].slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":");
}
