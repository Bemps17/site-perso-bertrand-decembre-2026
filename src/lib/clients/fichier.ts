import type { ChampFiche } from "./regles";

/** Excel en français enregistre souvent ses CSV dans l'ancien codage de Windows. */
export function decoder(octets: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(octets);
  } catch {
    return new TextDecoder("windows-1252").decode(octets);
  }
}

/** Lit un CSV : guillemets, retours à la ligne dans une case, séparateur « ; », « , » ou tabulation. */
export function lireCsv(contenu: string): string[][] {
  const texte = contenu.replace(/^\uFEFF/, "");
  const entete = texte.slice(0, /\r|\n/.exec(texte)?.index ?? texte.length).replace(/"[^"]*"/g, "");
  const compter = (signe: string) => entete.split(signe).length - 1;
  const separateur = [";", "\t", ","].reduce((a, b) => (compter(b) > compter(a) ? b : a));
  const lignes: string[][] = [[]];
  let caseEnCours = "";
  let entreGuillemets = false;
  const finir = () => {
    lignes.at(-1)!.push(caseEnCours.trim());
    caseEnCours = "";
  };
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i]!;
    if (entreGuillemets) {
      if (c !== '"') caseEnCours += c;
      else if (texte[i + 1] === '"') caseEnCours += texte[++i];
      else entreGuillemets = false;
    } else if (c === '"' && caseEnCours.trim() === "") {
      entreGuillemets = true;
      caseEnCours = "";
    } else if (c === separateur) finir();
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texte[i + 1] === "\n") i++;
      finir();
      lignes.push([]);
    } else caseEnCours += c;
  }
  finir();
  return lignes.filter((l) => l.some(Boolean));
}

const NOMS: Record<Exclude<ChampFiche, "metier">, string[]> = {
  nom: ["entreprise", "nom", "raison sociale", "societe", "denomination", "nom complet", "nom de l entreprise", "entreprise ou nom", "client"],
  interlocuteur: ["contact", "nom du contact", "interlocuteur", "dirigeant", "personne a qui parler"],
  telephone: ["telephone", "tel", "portable", "mobile", "numero de telephone"],
  email: ["email", "e mail", "courriel", "mail", "adresse e mail", "adresse email", "adresse mail"],
  site: ["site", "site web", "site internet", "url", "site actuel"],
  adresse: ["adresse", "adresse postale", "rue"],
  codePostal: ["code postal", "cp"],
  ville: ["ville", "commune"],
  siret: ["siret", "n siret", "numero siret"],
  notes: ["notes", "note", "commentaire", "commentaires", "remarques", "a savoir"],
};
const COLONNES = new Map(Object.entries(NOMS).flatMap(([champ, noms]) => noms.map((n) => [n, champ as ChampFiche])));

const simplifier = (titre: string) =>
  titre.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Chaque ligne du fichier, avec son numéro pour la retrouver dans Excel. */
export function lignesDuFichier(contenu: string): { numero: number; saisie: Partial<Record<ChampFiche, string>> }[] {
  const [entete, ...lignes] = lireCsv(contenu);
  const champs = (entete ?? []).map((t) => COLONNES.get(simplifier(t)));
  if (!champs.includes("nom")) return [];
  return lignes.map((cases, i) => {
    const saisie: Partial<Record<ChampFiche, string>> = {};
    champs.forEach((champ, colonne) => {
      if (champ && cases[colonne] && !saisie[champ]) saisie[champ] = cases[colonne];
    });
    // Excel efface le zéro du début : « 612345678 » et « 1000 » restent des valeurs justes.
    if (/^[1-9]\d{8}$/.test(saisie.telephone ?? "")) saisie.telephone = `0${saisie.telephone}`;
    if (/^\d{4}$/.test(saisie.codePostal ?? "")) saisie.codePostal = `0${saisie.codePostal}`;
    return { numero: i + 2, saisie };
  });
}

/** Une case qui commence par « = » lancerait une formule à l'ouverture dans un tableur. */
const cellule = (valeur: string | null | undefined) => {
  const texte = valeur ?? "";
  const sure = /^[=+\-@\t\r]/.test(texte) && !/^\+\d+$/.test(texte) ? `'${texte}` : texte;
  return /[;"\r\n]/.test(sure) ? `"${sure.replaceAll('"', '""')}"` : sure;
};

export const ecrireCsv = (lignes: (string | null | undefined)[][]) => `\uFEFF${lignes.map((l) => l.map(cellule).join(";")).join("\r\n")}\r\n`;
