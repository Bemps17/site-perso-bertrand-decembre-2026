import type { Precisions } from "@/lib/contact/precisions";
import type { Fonction, TypeProjet } from "@/lib/contact/valeurs";
import type { Etat, Manque, Moyen, Part, Sorte } from "@/lib/documents/regles";

export const SORTE: Record<Sorte, string> = { devis: "Devis", facture: "Facture", avoir: "Avoir" };
export const PART: Record<Part, string> = { tout: "Facture", acompte: "Facture d’acompte", solde: "Facture du solde" };
export const MOYEN: Record<Moyen, string> = { virement: "Virement", cheque: "Chèque", especes: "Espèces", carte: "Carte" };

const ETAT: Record<Etat, string> = { brouillon: "Brouillon", emis: "En attente", accepte: "Accepté", refuse: "Refusé", paye: "Payée", annule: "Annulé" };
export const nomEtat = (sorte: Sorte, etat: Etat, depasse: boolean): string => {
  if (sorte === "avoir") return "Émis";
  if (etat === "emis") return sorte === "devis" ? (depasse ? "Expiré" : "En attente de réponse") : depasse ? "En retard" : "À encaisser";
  return sorte === "facture" && etat === "annule" ? "Annulée" : ETAT[etat];
};

export const MANQUE: Record<Manque, string> = {
  titre: "un titre",
  lignes: "au moins une prestation",
  montant: "un montant supérieur à zéro",
  realiseLe: "la date de la prestation",
  "client-adresse": "l’adresse complète du client",
  nom: "votre nom",
  siret: "votre SIRET",
  adresse: "votre adresse",
  contact: "votre e-mail ou votre téléphone",
};
/** Où se corrige chaque manque. */
export const CORRIGER = { document: "Compléter le document", client: "Compléter la fiche du client", reglages: "Compléter mes informations" } as const;

export const DOCUMENTS = {
  titre: "Devis et factures",
  court: "Devis",
  onglets: { "en-cours": "En cours", devis: "Devis", factures: "Factures" },
  vide: {
    "en-cours": "Rien en cours. Un devis arrive ici dès que vous le commencez, et une facture y reste jusqu’à son paiement.",
    devis: "Aucun devis pour l’instant.",
    factures: "Aucune facture pour l’instant. Un devis accepté se transforme en facture en un bouton.",
  },
  aEncaisser: "À encaisser",
  encaisse: (annee: string) => `Encaissé en ${annee}`,
  nouveauDevis: "Nouveau devis",
  nouvelleFacture: "Nouvelle facture",
  pourQui: "Pour qui ?",
  choisir: "Choisissez une fiche",
  commencer: "Commencer",
  nouveauClient: "Créer une nouvelle fiche",
  sansClient: "Créez d’abord la fiche de votre client.",
  reglages: "Mes informations et mes prix",
  recettes: "Livre des recettes",
  rappel: (n: number) => (n === 1 ? "Une facture n’est pas payée" : `${n} factures ne sont pas payées`),
  rappelTexte: "La date de paiement est dépassée.",
  raccourci: "Faire un devis",
  raccourciTexte: "Choisissez le client, cochez les prestations.",
  fiche: "Devis et factures",
  ficheVide: "Rien pour l’instant.",
  brouillonDe: "Brouillon",
} as const;

export const EDITEUR = {
  nom: "Titre",
  nomAide: "Création du site de…",
  demande: "Sa demande",
  demandeAide: "Pour un premier devis, les prestations qu’il a demandées sont déjà cochées. À vous de corriger.",
  cocher: "Cochez ce que vous proposez",
  lignes: "Prestations",
  lignesVides: "Cochez une prestation, ou ajoutez une ligne.",
  ajouter: "Ajouter une ligne",
  retirer: "Retirer",
  ligne: "Prestation",
  detail: "Détail (facultatif)",
  quantite: "Quantité",
  prix: "Prix",
  remise: "Remise",
  remiseSorte: "Remise en",
  acompte: "Acompte à la commande (%)",
  validite: "Valable (jours)",
  paiement: "À payer sous (jours)",
  delai: "Délai de réalisation",
  delaiAide: "Quatre semaines après réception de vos textes",
  realiseLe: "Date de la prestation",
  acompteLe: "Acompte reçu le (si c’est déjà fait)",
  commande: "Numéro de commande du client (s’il en a un)",
  notes: "Mot pour le client (facultatif)",
  total: "Total",
  enregistrer: "Enregistrer",
  annuler: "Annuler",
  erreur: "Il reste quelque chose à corriger : chaque ligne a besoin d’un nom, d’une quantité et d’un prix en chiffres.",
  change: "Ce document vient d’être finalisé : il ne peut plus changer.",
} as const;

export const DOCUMENT = {
  brouillon: "Brouillon. Relisez-le, puis finalisez-le pour lui donner son numéro.",
  manque: "Avant de finaliser, il manque",
  finaliser: "Finaliser",
  finaliserAide: {
    devis: "Le devis reçoit son numéro et ne peut plus changer. Vous pourrez ensuite l’envoyer.",
    facture: "La facture reçoit son numéro et ne peut plus changer ni être supprimée. Une erreur se corrige avec un avoir.",
  },
  finaliserOui: { devis: "Oui, finaliser le devis", facture: "Oui, finaliser la facture" },
  electronique: "Depuis le 1er septembre 2027, une facture à un professionnel doit passer par une plateforme agréée par l’État. Le PDF ne suffit plus.",
  modifier: "Modifier",
  voir: "Voir le PDF",
  envoyer: "Envoyer",
  envoiRate: "L’envoi n’a pas marché. Ouvrez le PDF, puis partagez-le.",
  supprimer: "Supprimer le brouillon",
  supprimerAide: "Ce brouillon disparaîtra pour toujours.",
  supprimerOui: "Oui, supprimer",
  reponse: "Sa réponse",
  reponseAide: "Le client le signe depuis son espace, ou vous l’écrit. À noter ici seulement s’il vous l’écrit.",
  signature: "Signature",
  signePar: (nom: string, quand: string) => `Signé en ligne par ${nom}, ${quand}.`,
  preuve: "Voir la preuve",
  preuves: { accord: "Il a accepté", email: "Compte", acces: "Espace ouvert le", ip: "Adresse IP", navigateur: "Appareil", empreinte: "Empreinte du PDF signé" },
  original: "PDF tel que signé",
  accepte: "Accepté",
  refuse: "Refusé",
  reprendre: "Je me suis trompé",
  refaire: "Faire une nouvelle version",
  facturer: "Facturer",
  facturerAcompte: (montant: string) => `Facturer l’acompte de ${montant}`,
  facturerSolde: (montant: string) => `Facturer le solde de ${montant}`,
  facturerTout: (montant: string) => `Facturer ${montant}`,
  facturerFini: "Tout est facturé.",
  paiement: "Paiement",
  payeLe: "Reçu le",
  moyen: "Payé par",
  payer: "C’est payé",
  payeeLe: (jour: string, moyen: string) => `Payée le ${jour} (${moyen.toLowerCase()}).`,
  impayer: "Finalement, non",
  annuler: "Annuler avec un avoir",
  annulerAide: "Une facture finalisée ne s’efface pas. L’avoir l’annule en entier et reçoit son propre numéro. Vous pourrez ensuite en refaire une.",
  annulerOui: "Oui, créer l’avoir",
  annulerSolde: "Annulez d’abord la facture du solde, qui tient compte de cet acompte.",
  lies: "Documents liés",
  client: "Client",
  emisLe: "Date :",
  limite: { devis: "Valable jusqu’au", facture: "À payer avant le" },
  contenu: "Contenu",
} as const;

/** Ce que l'historique du client garde tout seul. */
export const TRACE = {
  emis: (nom: string, montant: string) => `${nom} : ${montant}`,
  accepte: (nom: string) => `${nom} accepté`,
  refuse: (nom: string) => `${nom} refusé`,
  signe: (nom: string) => `${nom} signé en ligne`,
  facturer: (nom: string) => `${nom} signé : préparer la facture`,
  paye: (nom: string, montant: string) => `${nom} payée : ${montant}`,
  relance: (nom: string) => `Demander sa réponse au ${nom.toLowerCase()}`,
} as const;

/** Textes imprimés sur le document. */
export const PDF = {
  brouillon: "BROUILLON",
  ei: "Entrepreneur individuel (EI)",
  siret: "SIRET",
  siretEnCours: "SIRET en cours d’attribution",
  pour: "Pour",
  numero: "N°",
  date: "Date",
  valable: "Valable jusqu’au",
  payer: "À payer avant le",
  realise: "Prestation réalisée le",
  acompteLe: "Acompte versé le",
  commande: "Commande",
  annule: (numero: string, le: string) => `Cet avoir annule la facture ${numero} du ${le}.`,
  colonnes: ["Prestation", "Quantité", "Prix HT", "Total HT"],
  sousTotal: "Sous-total HT",
  remise: "Remise",
  total: "Total HT",
  deduit: (numero: string) => `Acompte, facture ${numero}`,
  net: { devis: "Total à payer", facture: "Net à payer", avoir: "Montant de l’avoir" },
  acompte: (pct: number, montant: string) => `Acompte à la commande : ${pct} %, soit ${montant}. Le reste est à payer à la livraison.`,
  comptant: (jours: number) => `Paiement sous ${jours} jours après la facture.`,
  delai: "Délai",
  virement: "Pour payer par virement",
  signature: "Bon pour accord : date, nom et signature du client",
  signeEnLigne: "Bon pour accord, signé en ligne",
  page: (n: number, total: number) => `Page ${n} sur ${total}`,
} as const;

export const GROUPES = { site: "Sites web", option: "Options", appli: "Applis", identite: "Identité visuelle", contenu: "Photos, vidéos et réseaux", formation: "Formations", suite: "Après la livraison" } as const;
export type Groupe = keyof typeof GROUPES;
export type Prestation = { nom: string; detail?: string | null; prix: number; groupe: Groupe };

/** Prix de départ : la grille validée par Bertrand les 23 et 24 décembre 2026. Il les change ensuite dans l'administration. */
export const PRESTATIONS: readonly Prestation[] = [
  { nom: "Site d’une page", prix: 750, groupe: "site" },
  { nom: "Site de 4 pages", prix: 1200, groupe: "site" },
  { nom: "Refonte de votre site", prix: 750, groupe: "site" },
  { nom: "2 pages en plus", prix: 240, groupe: "option" },
  { nom: "Prise de rendez-vous", prix: 250, groupe: "option" },
  { nom: "Référencement local", prix: 300, groupe: "option" },
  { nom: "Blog", prix: 350, groupe: "option" },
  { nom: "Site installable sur le téléphone", prix: 400, groupe: "option" },
  { nom: "Devis en plusieurs étapes", prix: 450, groupe: "option" },
  { nom: "Gestion des chantiers", prix: 500, groupe: "option" },
  { nom: "Suivi en temps réel", prix: 600, groupe: "option" },
  { nom: "Espace client", prix: 1500, groupe: "option" },
  { nom: "Appli sur mesure", prix: 1500, groupe: "appli" },
  { nom: "Suivi des clients (mini-CRM)", prix: 1900, groupe: "appli" },
  { nom: "Logo", prix: 300, groupe: "identite" },
  { nom: "Logo et charte graphique", prix: 550, groupe: "identite" },
  { nom: "Projet d’enseigne", detail: "Hors fabrication et pose.", prix: 200, groupe: "identite" },
  { nom: "Carte, flyer ou affiche", detail: "Hors impression.", prix: 90, groupe: "identite" },
  { nom: "Maintenance, l’heure", prix: 45, groupe: "suite" },
];

const POUR_FONCTION: Partial<Record<Fonction, string>> = {
  google: "Référencement local",
  "rendez-vous": "Prise de rendez-vous",
  devis: "Devis en plusieurs étapes",
  blog: "Blog",
  "espace-client": "Espace client",
  installable: "Site installable sur le téléphone",
  clients: "Suivi des clients (mini-CRM)",
  chantiers: "Gestion des chantiers",
  "temps-reel": "Suivi en temps réel",
  enseigne: "Projet d’enseigne",
  imprimes: "Carte, flyer ou affiche",
};

/** Les prestations à cocher d'avance pour une demande du site. Une prestation renommée ou retirée des prix est ignorée. */
export function prestationsPour(type: TypeProjet, p: Precisions, prix: readonly Prestation[]): Prestation[] {
  const fonctions = p.fonctions ?? [];
  const depart: Record<TypeProjet, string | undefined> = {
    site: p.taille === "une-page" ? "Site d’une page" : p.taille === "plusieurs" ? "Site de 4 pages" : undefined,
    refonte: "Refonte de votre site",
    // Le suivi des clients est déjà une appli complète, avec son propre prix.
    appli: fonctions.includes("clients") ? undefined : "Appli sur mesure",
    // Une charte sans logo n'a pas de prix : Bertrand ajoute la ligne lui-même.
    identite: !fonctions.includes("logo") ? undefined : fonctions.includes("charte") ? "Logo et charte graphique" : "Logo",
    // Sans prix choisi par Bertrand, rien n’est coché d’avance.
    contenu: undefined,
    formation: undefined,
    autre: undefined,
  };
  // Une appli sur mesure s'installe déjà sur le téléphone.
  const options = fonctions.filter((f) => !(type === "appli" && f === "installable")).map((f) => POUR_FONCTION[f]);
  return [depart[type], ...options].flatMap((nom) => prix.find((x) => x.nom === nom) ?? []);
}

export const REGLAGES = {
  label: "Devis et factures",
  aide: "Vos informations sont imprimées sur chaque document. Les anciens ne changent pas.",
  enCours: "J’ai déposé mon dossier et j’attends mon SIRET",
  enCoursAide: "Le document porte alors « SIRET en cours d’attribution ».",
  siretFaux: "Ce SIRET n’est pas bon : vérifiez ses 14 chiffres.",
  ibanFaux: "Cet IBAN n’est pas bon : vérifiez-le.",
} as const;
