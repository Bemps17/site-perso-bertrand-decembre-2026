import type { RefusFichier } from "@/lib/espace/regles";

/** Textes de l'espace client, côté client et côté Bertrand. */
export const ESPACE = {
  titre: "Votre espace",
  bonjour: (nom: string) => `Bonjour ${nom}`,
  intro: "Nos messages, vos fichiers et vos devis, à l’abri. Vous seul et moi y avons accès.",
  description: "L’espace privé des clients de Bertrand Fouquet.",
  sortir: "Se déconnecter",
  retour: "Votre espace",
} as const;

export const CONNEXION = {
  titre: "Espace client",
  texte: "L’espace s’ouvre avec le lien que je vous ai envoyé. Ensuite, votre e-mail et votre mot de passe suffisent.",
  email: "E-mail",
  motDePasse: "Mot de passe",
  afficher: "Afficher le mot de passe",
  masquer: "Masquer le mot de passe",
  bouton: "Se connecter",
  attente: "Connexion…",
  oubli: "Mot de passe oublié ? Demandez-moi un nouveau lien.",
  faux: "L’e-mail ou le mot de passe ne correspond pas.",
  attendre: "Trop d’essais. Réessayez dans 15 minutes.",
  reseau: "Connexion au site impossible. Vérifiez le réseau, puis réessayez.",
} as const;

export const INVITATION = {
  titre: (nom: string) => `Bienvenue, ${nom}`,
  texte: "Choisissez votre mot de passe pour ouvrir votre espace.",
  bouton: "Ouvrir mon espace",
  attente: "Ouverture…",
  longueur: "12 caractères au moins",
  original: "Difficile à deviner",
  emailFaux: "Écrivez une adresse complète, comme prenom@exemple.fr.",
  tropCourt: "Il faut 12 caractères au moins.",
  tropCourant: "Trop facile à deviner. Ajoutez quelques mots sans rapport.",
  prise: "Cette adresse ouvre déjà un autre espace. Choisissez-en une autre.",
  perimeeTitre: "Ce lien ne marche plus",
  perimee: "Il a déjà servi, ou il a plus de sept jours. Si votre espace est ouvert, connectez-vous. Sinon, demandez-moi un nouveau lien.",
} as const;

export const ECHANGES = {
  messages: "Messages",
  vide: { client: "Écrivez-moi ici : je vous réponds au même endroit.", moi: "Aucun message pour l’instant." },
  auteur: { client: { client: "Vous", moi: "Bertrand" }, moi: { client: "Le client", moi: "Vous" } },
  lu: "Lu",
  message: "Votre message",
  envoyer: "Envoyer",
  envoye: "Message envoyé.",
  rate: "Votre message n’est pas parti. Réessayez.",
  trop: "Beaucoup de messages en peu de temps. Réessayez dans une heure.",
  fichiers: "Fichiers",
  fichiersVide: { client: "Déposez ici votre logo, vos photos et vos textes.", moi: "Aucun fichier pour l’instant." },
  fichiersAide: "Photos, vidéos, PDF, documents et ZIP. 15 Mo par fichier.",
  ajouter: "Ajouter des fichiers",
  envoi: (nom: string) => `Envoi de ${nom}…`,
  telecharger: "Télécharger",
  /** Dits par le lecteur d'écran : à l'œil, la liste suffit. */
  deposes: (n: number) => (n === 1 ? "Fichier ajouté." : `${n} fichiers ajoutés.`),
  retire: (nom: string) => `${nom} est retiré.`,
  retirer: (nom: string) => `Retirer ${nom}`,
  retirerSur: "Retirer ce fichier ?",
  oui: "Oui, retirer",
  non: "Non",
  recu: { client: "de Bertrand", moi: "du client" },
} as const;

export const REFUS_FICHIER: Record<RefusFichier | "nombre" | "echec", string> = {
  type: "ce format n’est pas accepté. Mettez-le dans un fichier ZIP.",
  taille: "il dépasse 15 Mo.",
  vide: "il est vide.",
  nombre: "l’espace est plein. Retirez d’abord un fichier.",
  echec: "l’envoi n’a pas marché. Réessayez.",
};

export const DOCUMENTS_CLIENT = {
  titre: "Devis et factures",
  vide: "Vos devis et vos factures arriveront ici.",
  lireEtSigner: "Lire et signer",
  voir: "Voir",
  payer: "Payer",
  pdf: "Voir le PDF",
  total: "Total",
  delai: "Délai",
  expire: "Ce devis a expiré. Écrivez-moi pour en recevoir un nouveau.",
  signe: (nom: string, quand: string) => `Signé par ${nom}, ${quand}.`,
  accepte: "Vous avez accepté ce devis.",
  question: "Une question sur ce document ? Écrivez-moi",
} as const;

export const SIGNER = {
  titre: "Signer ce devis",
  texte: "Relisez le devis. Votre signature vous engage, comme sur papier.",
  nom: "Votre prénom et votre nom",
  accord: (numero: string, montant: string) => `Bon pour accord. J’accepte le devis ${numero} de ${montant}, ses prestations et ses conditions.`,
  bouton: "Signer le devis",
  attente: "Signature…",
  garde: "Je garde la date, votre nom, votre e-mail et votre adresse IP comme preuve de votre accord.",
  nomFaux: "Écrivez votre prénom et votre nom.",
  accordFaux: "Cochez la case pour donner votre accord.",
  echec: "Ce devis ne peut plus être signé. Rechargez la page, ou écrivez-moi.",
} as const;

export const PAYER = {
  titre: "Payer par virement",
  texte: "Copiez ces éléments dans l’application de votre banque.",
  champs: { titulaire: "Titulaire", iban: "IBAN", bic: "BIC", montant: "Montant", reference: "Référence à indiquer" },
  copier: (quoi: string) => `Copier : ${quoi}`,
  copie: "Copié",
  prudence: "Méfiez-vous d’un autre RIB reçu par e-mail : au moindre doute, appelez-moi avant de payer.",
  sansRib: "Écrivez-moi pour savoir comment payer.",
  payee: "Cette facture est payée. Merci.",
} as const;

export const ADMIN_ESPACE = {
  titre: "Espace client",
  texte: "Un endroit privé pour vos messages, ses fichiers, ses devis à signer et vos factures à payer.",
  acces: "Son accès",
  ouvrir: "Ouvrir l’espace",
  inviter: "L’inviter",
  etat: {
    aucun: "Pas encore invité.",
    invite: (fin: string) => `Lien envoyé, pas encore utilisé. Il marche jusqu’au ${fin}.`,
    perime: "Le lien d’invitation a expiré.",
    ouvert: (email: string) => `Ouvert avec ${email}.`,
    vu: (quand: string) => `Dernière visite ${quand}.`,
  },
  creerLien: "Créer le lien d’invitation",
  nouveauLien: "Créer un nouveau lien",
  nouveauAide: "Pour un mot de passe oublié. L’ancien mot de passe marche jusqu’à ce que le client en choisisse un autre.",
  lien: "Envoyez-lui ce lien. Il ne sert qu’une fois, pendant sept jours, et ne s’affichera plus ici.",
  copier: "Copier le lien",
  copie: "Lien copié",
  whatsapp: "L’envoyer par WhatsApp",
  email: "L’envoyer par e-mail",
  objet: "Votre espace client",
  message: (lien: string) => `Bonjour, voici votre espace privé pour nos échanges, vos fichiers et vos devis. Ce lien vous sert à choisir votre mot de passe, il est personnel : ${lien}`,
  fermer: "Fermer l’accès",
  fermerAide: "Le client ne pourra plus entrer. Les messages, les fichiers et les documents restent ici.",
  fermerOui: "Oui, fermer l’accès",
  sansAcces: "Le client n’a pas encore ouvert son espace : il lira ceci plus tard.",
  rappel: (nom: string, ecrit: boolean) => `${nom} ${ecrit ? "vous a écrit" : "a déposé un fichier"}`,
  nouveaux: (messages: number, fichiers: number) =>
    [messages > 0 && `${messages} ${messages === 1 ? "nouveau message" : "nouveaux messages"}`, fichiers > 0 && `${fichiers} ${fichiers === 1 ? "nouveau fichier" : "nouveaux fichiers"}`].filter(Boolean).join(", "),
} as const;
