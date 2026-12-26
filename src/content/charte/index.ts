import type { NomIcone } from "@/components/ui/icone";
import liste from "./couleurs.json";

export type Couleur = { cle: string; nom: string; hex: string; cmjn: number[]; usage: string };
/** Partagées avec `scripts/charte.py`, qui fabrique le dossier à télécharger. */
export const couleurs: readonly Couleur[] = liste;

export const DOSSIER = "/charte/charte-bertrand-fouquet.zip";
const logo = (nom: string) => `/charte/logos/${nom}.svg`;

export const charte = {
  titre: "Ma charte graphique",
  recherche: "Charte graphique de Bertrand Fouquet : logos, couleurs, police",
  description: "Logos, couleurs, police et règles d’usage, avec un dossier à télécharger pour un développeur ou un imprimeur.",
  texte: "Tout pour utiliser mon image sans avoir à me demander : les fichiers, et ce qui est permis ou non.",
  telecharger: "Télécharger le dossier",
  contenu: "Logos, police, couleurs et règles. ZIP, 2 Mo.",
  technique: "Mode technique",
  copier: "Copier",
  copie: "Copié",
  permis: "Permis",
  interdit: "Interdit",
  sommaire: "Dans cette page",
  sections: [
    { cle: "logo", titre: "Le logo", icone: "signer" },
    { cle: "couleurs", titre: "Les couleurs", icone: "charte" },
    { cle: "police", titre: "La police", icone: "devis" },
    { cle: "elements", titre: "Les éléments", icone: "maquette" },
    { cle: "imprimer", titre: "Imprimer", icone: "imprimes" },
    { cle: "reprendre", titre: "Refaire un site", icone: "site" },
  ] satisfies { cle: string; titre: string; icone: NomIcone }[],
  logo: {
    texte: "Un caméléon accroché aux lettres BF. Chaque version existe pour fond sombre et pour fond clair.",
    versions: [
      { nom: "Principal", usage: "Partout où il y a la place. 24 mm de haut au moins, ou 72 pixels.", sombre: logo("perche-fond-sombre"), clair: logo("perche-fond-clair") },
      { nom: "Couché", usage: "Quand la hauteur manque. 12 mm de haut au moins, ou 36 pixels.", sombre: logo("cote-a-cote-fond-sombre"), clair: logo("cote-a-cote-fond-clair") },
      { nom: "Avec le nom", usage: "Carte, courrier, signature. 60 mm de large au moins, ou 220 pixels.", sombre: logo("signature-fond-sombre"), clair: logo("signature-fond-clair") },
      { nom: "Miniature", usage: "En dessous de 32 pixels ou de 8 mm : un trait plus épais, moins de détails.", sombre: logo("miniature-orange"), clair: logo("miniature-noir") },
    ],
    vide: { titre: "Le vide autour", texte: "Un quart de la hauteur du logo, sur les quatre côtés. Rien n’y entre." },
    permis: ["L’agrandir ou le réduire d’un bloc", "Le poser sur un fond uni, sombre ou clair", "Le caméléon seul, si le nom est écrit à côté", "Tout en noir ou tout en blanc, pour un tampon ou une gravure"],
    interdits: [
      { nom: "Le déformer", effet: "etire" },
      { nom: "Le pencher", effet: "penche" },
      { nom: "Changer ses couleurs", effet: "teinte" },
      { nom: "Lui donner une ombre", effet: "ombre" },
      { nom: "Le poser sur une photo chargée", effet: "charge" },
      { nom: "L’orange sur du blanc", effet: "pale" },
    ],
  },
  couleurs: {
    texte: "Beaucoup de noir, du texte clair, et une touche d’orange là où l’on veut attirer l’œil.",
    parts: "Sur une page : environ 75 % de nuit, 20 % de clair, 5 % d’orange.",
    toucher: "Touchez un code pour le copier.",
    lisible: "Ce qui se lit",
    paires: [
      { fond: "nuit", texte: "lune", permis: true },
      { fond: "nuit", texte: "brume", permis: true },
      { fond: "nuit", texte: "orange", permis: true },
      { fond: "orange", texte: "nuit", permis: true },
      { fond: "lune", texte: "braise", permis: true },
      { fond: "orange", texte: "lune", permis: false },
      { fond: "lune", texte: "orange", permis: false },
    ],
    oui: "se lit",
    non: "à éviter",
  },
  police: {
    texte: "Une seule famille, Archivo : large et grasse pour les titres, normale pour le texte.",
    exemple: "Caméléon du numérique",
    tailles: [
      { nom: "Titre", detail: "Largeur 118, graisse 700. De 44 à 104 pixels.", classe: "titre-section" },
      { nom: "Sous-titre", detail: "Largeur 100, graisse 600. De 24 à 32 pixels.", classe: "text-2xl font-semibold md:text-3xl" },
      { nom: "Texte", detail: "Largeur 100, graisse 400. 16 pixels au moins.", classe: "text-lg" },
    ],
    licence: "Archivo est libre (licence OFL) : on peut l’installer, l’imprimer et la transmettre. Elle est dans le dossier.",
    permis: ["Une ligne de 75 caractères au plus", "Les titres en minuscules, avec une majuscule au début"],
    interdits: ["Une deuxième police", "Un titre tout en capitales", "Un texte en dégradé"],
  },
  elements: {
    texte: "Des coins souples, du relief, du verre. Un seul bouton orange à l’écran.",
    principal: "Action principale",
    secondaire: "Action secondaire",
    icones: "Icônes Lucide, un seul trait, toujours à côté d’un mot.",
    permis: ["Un bouton de 52 pixels de haut, facile à toucher", "Avancer à droite, revenir à gauche", "De vraies photos de l’espace, assombries", "Couper les animations si le visiteur le demande"],
    interdits: ["Un bouton arrondi en gélule", "Un panneau violet", "Des dessins ou des émojis à la place des icônes", "Deux boutons orange côte à côte"],
  },
  imprimer: {
    texte: "Pour l’imprimeur, l’enseigne ou la broderie.",
    regles: [
      { nom: "Fichiers", texte: "Les logos en SVG : ils s’agrandissent sans perdre en netteté." },
      { nom: "Fond perdu", texte: "3 mm autour, et rien d’important à moins de 5 mm de la coupe." },
      { nom: "Images", texte: "300 points par pouce à la taille finale." },
      { nom: "Petits textes", texte: "7 points au moins, en noir pur (N 100)." },
      { nom: "Une seule encre", texte: "Le logo tout noir ou tout blanc." },
    ],
    alerte: "L’orange de l’écran n’existe pas tout à fait en encre. Les valeurs CMJN sont une base de départ : demandez une épreuve avant un grand tirage.",
  },
  reprendre: {
    texte: "La même base sert à un autre site, avec une autre marque.",
    etapes: [
      "Prendre le dossier 4-site : la feuille de style et ses règles.",
      "Changer les six couleurs en haut de la feuille de style.",
      "Remplacer les logos et la police.",
      "Vérifier que chaque texte se lit sur son fond.",
      "Réécrire la partie 2 des règles, propre à chaque site.",
    ],
  },
} as const;

const clarte = (hex: string) => {
  const [r, v, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
};

/** Le rapport de contraste entre deux couleurs, de 1 à 21. Il faut 4,5 pour lire un texte courant. */
export function contraste(a: string, b: string): number {
  const [haut, bas] = [clarte(a), clarte(b)].sort((x, y) => y - x) as [number, number];
  return (haut + 0.05) / (bas + 0.05);
}

export const rvb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");
export const couleur = (cle: string) => couleurs.find((c) => c.cle === cle)!;
