import type { Catalogue } from "@/lib/besoins/valeurs";

/**
 * Catalogue de départ, donné par Bertrand. Ses tarifs sont indicatifs (2 janvier 2027) : il les changera
 * dans l'administration. Montants en centimes, outils pour un an. null : à vérifier, ou à chiffrer.
 */
const RELEVE = "2027-01-02";

export const CATALOGUE: Catalogue = {
  solutions: {
    VITRINE_FIXE: {
      nom: "Site vitrine que je mets à jour",
      outils: "Cloudflare",
      couts: [{ nom: "Cloudflare", premiereAnnee: 0, suivantes: 0, taxe: null, note: "" }],
      tarifs: [{ nom: "1 page", prix: 750_00, aPartirDe: false }, { nom: "4 pages", prix: 1_200_00, aPartirDe: false }],
      releveLe: RELEVE,
      limites: ["Le client ne modifie rien lui-même : chaque changement passe par vous."],
      explication: [
        "Je crée un site qui présente votre activité et donne envie de vous contacter.",
        "Il s’affiche bien sur un téléphone comme sur un ordinateur.",
        "Vous n’avez rien à apprendre : quand un texte ou une photo change, vous me le dites.",
        "Je fais le changement pour vous, et vous ne payez que le temps passé.",
      ],
    },
    VITRINE_MODIFIABLE: {
      nom: "Site vitrine qu’il modifie lui-même",
      outils: "WordPress chez OVHcloud, offre Perso",
      couts: [{ nom: "OVHcloud, offre Perso", premiereAnnee: 43_06, suivantes: 86_26, taxe: "TTC", note: "" }],
      tarifs: [{ nom: "Création", prix: null, aPartirDe: false }],
      releveLe: RELEVE,
      limites: ["Le client, ou son salarié, doit prendre le temps de faire les changements.", "L’abonnement est à renouveler chaque année."],
      explication: [
        "Je crée un site qui présente votre activité et que vous pouvez modifier vous-même.",
        "Vous changez un texte, une photo ou un prix quand vous le voulez.",
        "Je vous montre comment faire avant de vous confier le site.",
        "Un abonnement annuel, à votre nom, garde le site en ligne.",
      ],
    },
    BOUTIQUE: {
      nom: "Boutique en ligne",
      outils: "Shopify Basic",
      couts: [
        { nom: "Shopify Basic, payé à l’année", premiereAnnee: 324_00, suivantes: 324_00, taxe: "HT", note: "27 € HT par mois, plus 1,5 % + 0,25 € par vente" },
        { nom: "Shopify Basic, payé au mois", premiereAnnee: 432_00, suivantes: 432_00, taxe: "HT", note: "36 € HT par mois, plus 1,5 % + 0,25 € par vente" },
      ],
      tarifs: [{ nom: "Création", prix: null, aPartirDe: false }],
      releveLe: RELEVE,
      limites: ["L’abonnement est dû même sans vente.", "Une commission s’ajoute à chaque vente."],
      explication: [
        "Je crée une boutique où vos clients choisissent leurs produits et paient en ligne.",
        "Vous voyez les commandes arriver et vous gérez vos produits au même endroit.",
        "Vos clients suivent leur commande sans vous appeler.",
        "Il y a un abonnement chaque mois, et une petite commission sur chaque vente.",
      ],
    },
    ESPACE_CLIENT: {
      nom: "Espace client ou appli",
      outils: "Cloudflare et Neon",
      couts: [{ nom: "Cloudflare et Neon", premiereAnnee: null, suivantes: null, taxe: null, note: "Gratuit pour démarrer, puis selon l’usage (à vérifier)" }],
      tarifs: [{ nom: "Espace client", prix: 1_500_00, aPartirDe: true }, { nom: "Appli sur mesure, sur devis", prix: null, aPartirDe: false }],
      releveLe: RELEVE,
      limites: ["Le coût mensuel dépend de l’usage : à vérifier avant de s’engager."],
      explication: [
        "Je crée un espace privé où chacun de vos clients se connecte.",
        "Il y retrouve ses documents et voit où en est son dossier.",
        "Chaque client ne voit que ce qui le concerne.",
        "Nous commençons par l’essentiel, puis nous ajoutons ce qui vous manque.",
      ],
    },
    OUTIL_SUR_MESURE: {
      nom: "Outil sur mesure",
      outils: "À définir après étude du besoin",
      couts: [{ nom: "Outils à définir", premiereAnnee: null, suivantes: null, taxe: null, note: "" }],
      tarifs: [{ nom: "Sur devis, après étude du besoin", prix: null, aPartirDe: false }],
      releveLe: RELEVE,
      limites: ["Le lien avec un logiciel qu’il utilise déjà dépend de ce logiciel : à vérifier."],
      explication: [
        "Je crée un outil pour les tâches qui vous prennent trop de temps.",
        "Nous regardons d’abord ensemble comment vous travaillez aujourd’hui.",
        "Je fais une première version, avec l’essentiel.",
        "Vous l’essayez, puis je l’améliore selon vos retours.",
      ],
    },
  },
  options: {
    OPTION_RDV: {
      nom: "Prise de rendez-vous",
      outils: "Cal.com",
      // L'ordre compte : le moteur prend le premier pour une personne, le second pour plusieurs.
      couts: [
        { nom: "Cal.com, une personne", premiereAnnee: 0, suivantes: 0, taxe: null, note: "" },
        { nom: "Cal.com, plusieurs personnes", premiereAnnee: null, suivantes: null, taxe: null, note: "À vérifier" },
      ],
      tarifs: [{ nom: "Mise en place", prix: 250_00, aPartirDe: false }],
      releveLe: RELEVE,
      limites: [],
      permet: "réserver un rendez-vous en ligne",
    },
    OPTION_PAIEMENT: {
      nom: "Lien de paiement",
      outils: "Stripe",
      couts: [{ nom: "Stripe", premiereAnnee: 0, suivantes: 0, taxe: null, note: "1,5 % + 0,25 € par paiement (carte européenne standard)" }],
      tarifs: [{ nom: "Mise en place", prix: null, aPartirDe: false }],
      releveLe: RELEVE,
      limites: ["Une commission s’ajoute à chaque paiement."],
      permet: "vous payer en ligne",
    },
  },
  domaine: { nom: "Nom de domaine en .fr chez OVHcloud", premiereAnnee: 5_99, suivantes: 9_35, taxe: "TTC", note: "", releveLe: RELEVE },
  // Contenu proposé le 2 janvier 2027, à valider par Bertrand : c'est lui qui s'y engage. Aucun prix fixé.
  pack: {
    nom: "Pack tranquillité",
    inclus: [
      "Je garde le site ou l’outil en ligne, à jour et sauvegardé.",
      "Je paie et je renouvelle les abonnements à votre place.",
      "Je fais vos petits changements chaque mois, dans une durée fixée ensemble.",
      "Je vous réponds en priorité quand quelque chose ne va pas.",
      "Une fois par an, nous regardons ensemble ce qui marche et ce qu’il faut améliorer.",
    ],
    parMois: null,
  },
  retouches: 45_00,
};
