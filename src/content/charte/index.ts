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
    { cle: "logo", titre: "Les deux logos", icone: "signer" },
    { cle: "couleurs", titre: "Les couleurs", icone: "charte" },
    { cle: "police", titre: "La police", icone: "devis" },
    { cle: "elements", titre: "Les éléments", icone: "maquette" },
    { cle: "imprimer", titre: "Imprimer", icone: "imprimes" },
    { cle: "reprendre", titre: "Refaire un site", icone: "site" },
  ] satisfies { cle: string; titre: string; icone: NomIcone }[],
  logo: {
    texte: "J’ai deux logos distincts. Le BF signe, le caméléon illustre. Un seul suffit presque toujours.",
    groupes: [
      {
        titre: "Le BF, ma signature",
        texte: "Mon logo d’origine : mes initiales sur fond orange. C’est lui qui dit de qui vient le travail.",
        versions: [
          { nom: "Sur son fond orange", usage: "La version à choisir d’abord. 8 mm au moins, ou 24 pixels.", sombre: logo("bf-orange"), clair: logo("bf-orange") },
          { nom: "Sans fond", usage: "Pour signer discrètement, ou en une seule encre. 5 mm de haut au moins, ou 16 pixels.", sombre: logo("bf-blanc"), clair: logo("bf-noir") },
        ],
      },
      {
        titre: "Le caméléon, mon emblème",
        texte: "Plus récent. Il donne le ton : une page d’accueil, une affiche, un autocollant.",
        versions: [
          { nom: "Complet", usage: "En orange, sur fond sombre comme sur fond blanc. 8 mm au moins, ou 32 pixels.", sombre: logo("cameleon-orange"), clair: logo("cameleon-orange") },
          { nom: "Miniature", usage: "En dessous de cette taille : un trait plus épais, moins de détails. Ici en orange et en noir.", sombre: logo("miniature-orange"), clair: logo("miniature-noir") },
        ],
      },
      {
        titre: "Les deux ensemble",
        texte: "Une option, jamais une obligation. Ils peuvent aussi vivre à deux endroits du même support.",
        versions: [
          { nom: "Perché", usage: "Quand il y a de la hauteur. 24 mm de haut au moins, ou 72 pixels.", sombre: logo("perche-fond-sombre"), clair: logo("perche-fond-clair") },
          { nom: "Côte à côte", usage: "Quand la hauteur manque. 12 mm de haut au moins, ou 36 pixels.", sombre: logo("cote-a-cote-fond-sombre"), clair: logo("cote-a-cote-fond-clair") },
          { nom: "Avec le nom", usage: "Carte ou courrier. 60 mm de large au moins, ou 220 pixels.", sombre: logo("signature-fond-sombre"), clair: logo("signature-fond-clair") },
        ],
      },
    ],
    vide: { titre: "Le vide autour", texte: "Un quart de la hauteur du logo, sur les quatre côtés. Rien n’y entre." },
    ombre: {
      titre: "L’ombre qui aide",
      texte: "Une ombre douce et sombre est permise quand elle détache le logo du fond. Si l’on voit l’ombre avant le logo, elle est de trop.",
      exemples: [
        { nom: "Légère, sur fond blanc", effet: "douce", fichier: logo("cameleon-orange") },
        { nom: "Légère, sous le BF", effet: "douce", fichier: logo("bf-orange") },
        { nom: "Plus forte, sur une photo", effet: "photo", fichier: logo("cameleon-blanc") },
      ],
    },
    permis: ["Utiliser le BF seul, ou le caméléon seul", "Signer avec le BF et placer le caméléon ailleurs", "L’orange sur fond blanc, pour les deux logos", "Les agrandir ou les réduire d’un bloc", "Tout en noir ou tout en blanc, pour un tampon ou une gravure"],
    interdits: [
      { nom: "Le déformer", effet: "etire", fichier: logo("bf-orange") },
      { nom: "Le pencher", effet: "penche", fichier: logo("bf-orange") },
      { nom: "Changer ses couleurs", effet: "teinte", fichier: logo("bf-orange") },
      { nom: "Une ombre dure et décalée", effet: "dure", fichier: logo("cameleon-orange") },
      { nom: "Une ombre colorée", effet: "coloree", fichier: logo("cameleon-orange") },
      { nom: "Une photo chargée, sans ombre pour le détacher", effet: "charge", fichier: logo("cameleon-orange") },
    ],
  },
  couleurs: {
    texte: "Beaucoup de noir, du texte clair, et une touche d’orange là où l’on veut attirer l’œil.",
    parts: "Sur une page : environ 75 % de nuit, 20 % de clair, 5 % d’orange.",
    toucher: "Touchez un code pour le copier.",
    lisible: "Ce qui se lit",
    exception: "Ces limites valent pour un texte à lire. Un logo n’y est pas soumis : l’orange et le blanc vont ensemble.",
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
