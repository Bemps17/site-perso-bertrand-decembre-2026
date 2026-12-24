import type { Fond, Motif } from "@/lib/avis/regles";

/** Textes des avis et des logos : sur le site, dans l'espace client et dans l'administration. */
export const CONFIANCE = {
  titre: "Ils m’ont fait confiance",
  logos: "Mes clients",
  logo: (nom: string) => `Logo de ${nom}`,
  choisis: (montres: number, total: number) => (montres < total ? `J’en montre ${montres} ici, sur ${total}.` : ""),
  tous: (total: number) => (total === 1 ? "Voir la page des avis" : `Lire les ${total} avis`),
  travail: (travail: string, mois: string) => `${travail}, ${mois}`,
  publie: (jour: string, modifie: string | null) => `Publié le ${jour}${modifie ? `, modifié le ${modifie}` : ""}`,
  reponse: "Ma réponse",
} as const;

export const PAGE_AVIS = {
  titre: "Avis de mes clients",
  description: "Les avis des clients de Bertrand Fouquet, tous écrits dans leur espace privé et publiés sans retouche.",
  texte: "Du plus récent au plus ancien.",
  regles: {
    titre: "Comment marchent ces avis",
    liste: [
      { icone: "cadenas", texte: "Seuls mes clients peuvent en écrire un. Je les y invite dans leur espace privé, une fois le travail terminé." },
      { icone: "voir", texte: "Je lis chaque avis avant de le publier, sous trente jours. Je n’en corrige aucun, et je publie aussi les moins bons." },
      { icone: "fermer", texte: "J’en refuse un seulement s’il contient des insultes, une information privée, ou s’il ne parle pas du travail. Son auteur en connaît la raison." },
      { icone: "tarifs", texte: "Je ne donne rien en échange d’un avis : ni argent, ni remise, ni cadeau." },
      { icone: "personne", texte: "L’auteur peut modifier ou retirer son avis à tout moment. Je ne donne pas ses coordonnées." },
      { icone: "heures", texte: "Un avis reste ici cinq ans au plus." },
    ],
  },
} as const;

const MOTIF: Record<Motif, string> = {
  insultes: "Il contient des insultes",
  prive: "Il contient une information privée",
  "hors-sujet": "Il ne parle pas du travail",
};

export const AVIS_CLIENT = {
  titre: "Votre avis",
  texte: (travail: string) => `Que retenez-vous de notre travail : « ${travail} » ? Dites-le avec vos mots, le bon comme le moins bon.`,
  avis: "Votre avis",
  auteur: "Votre nom, tel qu’il s’affichera",
  fonction: "Votre entreprise ou votre fonction (facultatif)",
  accord: "J’accepte que Bertrand Fouquet publie cet avis et ce nom sur son site. Je peux le modifier ou le retirer à tout moment.",
  envoyer: "Envoyer mon avis",
  attente: "Envoi…",
  etat: {
    lecture: "Merci. Je le lis, puis je le publie sous trente jours.",
    publie: "Merci. Votre avis est en ligne.",
    refus: (motif: Motif) => `Je n’ai pas publié cet avis. ${MOTIF[motif]}. Vous pouvez le modifier.`,
  },
  voir: "Le voir sur le site",
  modifier: "Modifier",
  modifierAide: "Il quittera le site le temps que je le relise.",
  retirer: "Retirer mon avis",
  retirerAide: "Il sera effacé tout de suite, sur le site aussi.",
  retirerOui: "Oui, le retirer",
  erreurs: { texte: "Écrivez votre avis en quelques mots.", auteur: "Indiquez le nom à afficher.", accord: "Cochez la case pour que je puisse le publier." },
  logo: {
    titre: "Votre logo sur mon site",
    texte: "J’aimerais vous citer parmi mes clients. C’est vous qui décidez.",
    accord: (nom: string) => `J’autorise Bertrand Fouquet à montrer le nom et le logo de ${nom} sur son site, pour dire que nous avons travaillé ensemble. Je peux changer d’avis à tout moment.`,
    donner: "Donner mon accord",
    donne: (jour: string) => `Vous avez donné votre accord le ${jour}. Merci.`,
    depot: "Déposez votre logo dans « Fichiers », si ce n’est pas déjà fait.",
    reprendre: "Retirer mon accord",
    reprendreAide: "Votre nom et votre logo quittent mon site tout de suite.",
    reprendreOui: "Oui, retirer",
  },
} as const;

export const ADMIN_AVIS = {
  titre: "Avis et logo",
  texte: "Une fois le travail terminé, demandez un avis et l’accord pour montrer le logo. Le client répond dans son espace.",
  travail: "Quel travail ?",
  travailAide: "Ces mots s’affichent sous l’avis.",
  termine: "Terminé le",
  demander: "Demander un avis",
  demande: "La demande est dans son espace. Prévenez-le par message.",
  annuler: "Annuler la demande",
  attendu: "Pas encore d’avis.",
  publier: "Publier",
  publie: (jour: string) => `En ligne depuis le ${jour}.`,
  enAvant: "Montrer sur l’accueil",
  enAvantAide: "L’accueil montre les trois plus récents parmi ceux que vous choisissez.",
  plusEnAvant: "Retirer de l’accueil",
  surAccueil: "Il est aussi sur l’accueil.",
  refuser: "Ne pas publier",
  refuserAide: "Trois raisons seulement. Un avis négatif se publie aussi : la loi interdit de fausser l’image donnée par les avis. Répondez-lui plutôt, les visiteurs vous liront. Le client voit la raison choisie.",
  refuserOui: "Confirmer",
  refuse: (motif: Motif) => `Non publié. ${MOTIF[motif]}.`,
  motif: MOTIF,
  reponse: "Votre réponse, affichée sous l’avis",
  enregistrer: "Enregistrer la réponse",
  logo: {
    titre: "Logo",
    attendu: "Pas encore d’accord pour le logo.",
    accord: (jour: string) => `Accord donné le ${jour}.`,
    vide: "Aucune image dans les fichiers. Demandez-lui son logo, ou ajoutez-le vous-même dans « Fichiers » (PNG, JPG ou WebP).",
    choisir: "Quel fichier est le logo ?",
    fond: "Fond derrière le logo",
    fonds: { clair: "Clair", sombre: "Sombre" } satisfies Record<Fond, string>,
    poser: "Montrer sur le site",
    garder: "Garder le logo actuel",
    changer: "Enregistrer",
    enLigne: "Le logo est sur l’accueil.",
    retirer: "Retirer du site",
    echec: "Cette image ne s’ouvre pas. Essayez avec un autre fichier.",
  },
  perime: "Le client vient de modifier son avis. Relisez-le avant de choisir.",
  rappel: (nom: string, avis: boolean) => (avis ? `${nom} a laissé un avis` : `${nom} accepte de montrer son logo`),
  rappelTexte: (avis: boolean) => (avis ? "À lire et à publier sous trente jours." : "Choisissez l’image à afficher sur l’accueil."),
} as const;
