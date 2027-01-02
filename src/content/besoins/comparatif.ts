import type { Code } from "@/lib/besoins/valeurs";

/**
 * Les solutions à comparer, par besoin. Aucun prix ici : Bertrand les relève sur la page officielle et les saisit dans l'administration.
 * Avantages et inconvénients généraux, sans chiffre : un chiffre vieillit, et doit venir du fournisseur.
 */
export type Fournisseur = { cle: string; nom: string; pays: string; plus: readonly string[]; moins: readonly string[]; site: string };
export type Famille = { cle: string; titre: string; /** Les solutions du catalogue que cette famille concerne. */ pour: readonly Code[]; fournisseurs: readonly Fournisseur[] };

export const COMPARATIF: readonly Famille[] = [
  {
    cle: "hebergement", titre: "Garder le site en ligne", pour: ["VITRINE_FIXE", "VITRINE_MODIFIABLE"],
    fournisseurs: [
      { cle: "cloudflare", nom: "Cloudflare", pays: "États-Unis", plus: ["Très rapide", "Presque rien à entretenir"], moins: ["Le client ne modifie pas le site seul", "Assistance surtout en anglais"], site: "https://www.cloudflare.com/fr-fr/" },
      { cle: "ovhcloud", nom: "OVHcloud", pays: "France", plus: ["Données en France", "WordPress, nom de domaine et e-mail au même endroit"], moins: ["Le prix augmente après la première année", "WordPress est à tenir à jour"], site: "https://www.ovhcloud.com/fr/web-hosting/" },
      { cle: "o2switch", nom: "o2switch", pays: "France", plus: ["Données en France", "Assistance en français"], moins: ["Plus grand que nécessaire pour un petit site", "WordPress est à tenir à jour"], site: "https://www.o2switch.fr/" },
      { cle: "infomaniak", nom: "Infomaniak", pays: "Suisse", plus: ["Données en Suisse", "Démarche écologique mise en avant", "E-mail et outils de bureau au même endroit"], moins: ["Hors Union européenne, mais la Suisse est reconnue par l’Europe", "WordPress est à tenir à jour"], site: "https://www.infomaniak.com/fr" },
      { cle: "hostinger", nom: "Hostinger", pays: "Lituanie", plus: ["Prix de départ bas", "Simple à prendre en main"], moins: ["Le prix de départ demande un engagement long", "Le renouvellement est plus cher"], site: "https://www.hostinger.com/fr" },
      { cle: "ionos", nom: "IONOS", pays: "Allemagne", plus: ["Entreprise européenne", "Nom de domaine et e-mail au même endroit"], moins: ["Le prix augmente après la première année", "Plusieurs offres qui se ressemblent"], site: "https://www.ionos.fr/" },
    ],
  },
  {
    cle: "tout-en-un", titre: "Site tout-en-un, que le client modifie", pour: ["VITRINE_MODIFIABLE"],
    fournisseurs: [
      { cle: "wix", nom: "Wix", pays: "Israël", plus: ["Le client modifie la page en la voyant", "Rendez-vous et vente possibles"], moins: ["Abonnement tant que le site existe", "Le site ne se déplace pas ailleurs"], site: "https://fr.wix.com/" },
      { cle: "squarespace", nom: "Squarespace", pays: "États-Unis", plus: ["Beaux modèles", "Simple à tenir à jour"], moins: ["Moins libre pour un design unique", "Le site se déplace difficilement"], site: "https://fr.squarespace.com/" },
      { cle: "webflow", nom: "Webflow", pays: "États-Unis", plus: ["Design très libre", "Le client change textes et photos sans casser la page"], moins: ["Plus long à apprendre", "Outil et assistance surtout en anglais"], site: "https://webflow.com/" },
      { cle: "framer", nom: "Framer", pays: "Pays-Bas", plus: ["Design soigné et animations", "Rapide à construire"], moins: ["Le site ne se déplace pas ailleurs", "Moins adapté à un gros catalogue"], site: "https://www.framer.com/" },
    ],
  },
  {
    cle: "boutique", titre: "Vendre en ligne", pour: ["BOUTIQUE"],
    fournisseurs: [
      { cle: "shopify", nom: "Shopify", pays: "Canada", plus: ["Complet : stock, livraison, paiement", "Rien à entretenir"], moins: ["Abonnement même sans vente", "Des extensions payantes s’ajoutent vite"], site: "https://www.shopify.com/fr" },
      { cle: "woocommerce", nom: "WooCommerce", pays: "États-Unis", plus: ["S’ajoute à un site WordPress", "La boutique vous appartient, et se déplace"], moins: ["À tenir à jour et à surveiller", "L’hébergement est à payer à part"], site: "https://woocommerce.com/" },
      { cle: "prestashop", nom: "PrestaShop", pays: "France", plus: ["Né en France, règles françaises bien couvertes", "Adapté aux grands catalogues"], moins: ["Plus technique à entretenir", "Modules souvent payants"], site: "https://prestashop.fr/" },
      { cle: "wix-boutique", nom: "Wix, offre boutique", pays: "Israël", plus: ["Site et boutique au même endroit", "Facile pour peu de produits"], moins: ["Limité quand la boutique grandit", "Le site ne se déplace pas ailleurs"], site: "https://fr.wix.com/" },
    ],
  },
  {
    cle: "rdv", titre: "Prendre rendez-vous", pour: ["OPTION_RDV"],
    fournisseurs: [
      { cle: "calcom", nom: "Cal.com", pays: "États-Unis", plus: ["S’intègre proprement au site", "Logiciel ouvert"], moins: ["Réglages parfois en anglais"], site: "https://cal.com/" },
      { cle: "calendly", nom: "Calendly", pays: "États-Unis", plus: ["Connu et très simple", "Se relie à Google et à Microsoft"], moins: ["Apparence peu modifiable"], site: "https://calendly.com/fr" },
      { cle: "planity", nom: "Planity", pays: "France", plus: ["Connu du public pour la coiffure et la beauté", "Amène aussi de nouveaux clients"], moins: ["Réservé à ces métiers", "Le salon y est affiché à côté de ses concurrents"], site: "https://www.planity.com/" },
    ],
  },
  {
    cle: "paiement", titre: "Être payé en ligne", pour: ["OPTION_PAIEMENT", "BOUTIQUE"],
    fournisseurs: [
      { cle: "stripe", nom: "Stripe", pays: "États-Unis et Irlande", plus: ["S’intègre proprement au site", "Liens de paiement simples à envoyer"], moins: ["Commission sur chaque paiement", "Assistance à distance seulement"], site: "https://stripe.com/fr" },
      { cle: "sumup", nom: "SumUp", pays: "Allemagne", plus: ["Le même compte au comptoir et en ligne", "Simple pour un commerçant"], moins: ["Commission sur chaque paiement", "Moins souple dans un site sur mesure"], site: "https://www.sumup.com/fr-fr/" },
      { cle: "paypal", nom: "PayPal", pays: "États-Unis et Luxembourg", plus: ["Connu, il rassure l’acheteur"], moins: ["Commission souvent plus élevée, à vérifier", "L’acheteur quitte le site pour payer"], site: "https://www.paypal.com/fr/business" },
      { cle: "mollie", nom: "Mollie", pays: "Pays-Bas", plus: ["Entreprise européenne", "Nombreux moyens de paiement"], moins: ["Commission sur chaque paiement"], site: "https://www.mollie.com/fr" },
    ],
  },
  {
    cle: "espace", titre: "Espace client, appli ou outil sur mesure", pour: ["ESPACE_CLIENT", "OUTIL_SUR_MESURE"],
    fournisseurs: [
      { cle: "neon", nom: "Sur mesure, avec Cloudflare et Neon", pays: "États-Unis, données en Europe possibles", plus: ["Fait exactement pour lui", "Se complète au fil du temps"], moins: ["Plus long et plus cher à créer", "Il dépend de vous pour les évolutions"], site: "https://neon.com/" },
      { cle: "supabase", nom: "Sur mesure, avec Supabase", pays: "États-Unis, données en Europe possibles", plus: ["Connexion et fichiers déjà prévus", "Logiciel ouvert"], moins: ["L’abonnement grandit avec l’usage"], site: "https://supabase.com/" },
      { cle: "airtable", nom: "Airtable", pays: "États-Unis", plus: ["Rapide à mettre en place", "Le client ajoute ses colonnes lui-même"], moins: ["Abonnement par personne", "Données gardées aux États-Unis, à vérifier"], site: "https://www.airtable.com/" },
      { cle: "notion", nom: "Notion", pays: "États-Unis", plus: ["Simple pour suivre des dossiers", "Agréable à utiliser"], moins: ["Pas fait pour la facturation", "Partage avec des clients limité"], site: "https://www.notion.com/fr" },
    ],
  },
  {
    cle: "facturation", titre: "Devis et factures : un logiciel tout prêt", pour: ["OUTIL_SUR_MESURE"],
    fournisseurs: [
      { cle: "obat", nom: "Obat", pays: "France", plus: ["Pensé pour le bâtiment : devis, factures, chantiers", "Disponible tout de suite"], moins: ["Abonnement", "Il s’adapte au logiciel, pas l’inverse"], site: "https://www.obat.fr/" },
      { cle: "pennylane", nom: "Pennylane", pays: "France", plus: ["Partagé avec son comptable", "Factures et banque au même endroit"], moins: ["Abonnement", "Plus large que le seul besoin de facturer"], site: "https://www.pennylane.com/" },
    ],
  },
];
