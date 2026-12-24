import type { Panne } from "@/lib/redaction/groq";

export const REDIGER = {
  titre: "Nouvel article",
  onglets: { ia: "Écrire avec l’IA", coller: "J’ai déjà un texte" },
  raccourci: "Écrire avec l’IA, ou coller un texte",
  sujet: "Sujet",
  sujetAide: "Combien coûte un site pour un gîte ?",
  categorie: "Rubrique",
  idees: "Me donner des idées",
  ideesEnCours: "Je cherche des idées…",
  avis: "Votre avis, ou ce que vous avez vécu",
  avisAide: "Facultatif, mais c’est ce qui rend l’article différent des autres. Quelques mots suffisent, vous pouvez dicter.",
  taille: "Longueur",
  plus: "Aller plus loin",
  question: "La question que se pose le lecteur",
  liens: "Des pages à lire avant d’écrire, une par ligne",
  web: "Chercher des sources sur le web",
  ecrire: "Écrire le brouillon",
  etapes: { recherche: "Je cherche des faits et leurs sources…", ecriture: "J’écris l’article…" },
  duree: "Une à deux minutes. Gardez cette page ouverte.",
  fini: "Votre brouillon est prêt.",
  sansSources: "Je n’ai pas trouvé de sources cette fois. Contrôlez chaque fait, ou relancez.",
  relire: "Rien n’est publié. Relisez-le, ouvrez chaque source, ajoutez une image, puis publiez.",
  aVerifier: "À vérifier avant de publier",
  sources: "Sources à ouvrir",
  ouvrir: "Ouvrir le brouillon",
  autre: "En écrire un autre",
  sujetManquant: "Dites-moi le sujet.",
  incomplet: "L’IA a rendu un article incomplet. Relancez.",
} as const;

export const COLLER = {
  intro: "Collez votre texte, ou la réponse d’une autre IA. Il prend la mise en page du blog, et vos mots ne changent pas.",
  texte: "Votre texte",
  aide: "Une ligne vide entre deux paragraphes. Une ligne courte et seule devient un titre. Les listes à tirets, le Markdown et le JSON marchent aussi.",
  fichier: "Ou choisissez un fichier (.txt, .md ou .json)",
  origine: "Qui l’a écrit ?",
  origines: { ecrit: "Moi", assiste: "Une IA. Le site le dira" },
  bouton: "Mettre en page",
  vide: "Collez un texte, ou choisissez un fichier.",
  illisible: "Je n’arrive pas à lire ce texte. Il faut au moins un titre et un paragraphe.",
  tropGros: "Ce fichier est trop gros pour un article.",
  modele: "Copier le modèle pour une autre IA",
  modeleAide: "Collez-le dans ChatGPT ou Claude, complétez le sujet, puis rapportez sa réponse ici.",
  copie: "Copié",
} as const;

export const CLE = {
  titre: "Votre clé Groq",
  intro: "Groq prête l’IA qui écrit. La clé est comme un mot de passe : elle ne sert qu’ici.",
  etapes: ["Ouvrez la page des clés de Groq et connectez-vous.", "Touchez « Create API Key », donnez-lui un nom, puis copiez-la.", "Collez-la ici."],
  lien: { href: "https://console.groq.com/keys", texte: "Ouvrir la page des clés" },
  champ: "Clé",
  aide: "Elle est chiffrée, gardée sur le serveur et jamais réaffichée. Elle n’est pas dans vos sauvegardes.",
  enregistrer: "Essayer et enregistrer",
  presente: "Votre clé Groq est enregistrée.",
  remplacer: "Remplacer la clé",
  effacer: "Effacer la clé",
  format: "Une clé Groq commence par « gsk_ ».",
} as const;

export const PANNES: Record<Panne, string> = {
  "sans-cle": "Enregistrez d’abord votre clé Groq, en bas de cette page.",
  cle: "Groq refuse cette clé. Vérifiez-la, ou créez-en une nouvelle.",
  limite: "La limite gratuite de Groq est atteinte pour l’instant. Réessayez dans quelques minutes.",
  panne: "Groq ne répond pas. Réessayez dans un moment.",
};
