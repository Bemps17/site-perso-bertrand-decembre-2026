/**
 * Les versions du site, la plus récente en premier. Affichées dans /admin/versions.
 * À compléter à chaque mise en ligne : 1.6 devient 1.7 pour une nouveauté, 1.6.1 pour une simple correction.
 * Écrire ce qui change pour Bertrand ou ses visiteurs, en mots simples. Le dépôt est public : aucun nom de client.
 */
export type Version = { numero: string; date: string; titre: string; site?: readonly string[]; administration?: readonly string[]; corrections?: readonly string[] };

export const VERSIONS: readonly [Version, ...Version[]] = [
  {
    numero: "1.10",
    date: "2027-01-02",
    titre: "Exporter et comparer",
    administration: [
      "« Copier pour Claude » prépare un texte à coller dans une IA : elle cherche les prix du jour, compare les solutions et dit ce qui manque au questionnaire. Le nom, l’e-mail et le téléphone du client sont retirés.",
      "Les besoins s’exportent aussi en PDF pour le client, en CSV pour Excel et en JSON, un par un ou tous ensemble.",
      "« Comparer les fournisseurs » montre plusieurs solutions par besoin, avec leurs avantages et leurs inconvénients. Vous y notez les prix relevés, avec leur date.",
      "Le client peut expliquer son besoin avec ses mots, sans répondre aux questions. Il peut aussi demander un outil ou une appli, sans site.",
      "Un « pack tranquillité » est proposé en plus de chaque projet. Son prix reste à fixer.",
    ],
  },
  {
    numero: "1.9",
    date: "2027-01-02",
    titre: "Votre client répond seul",
    administration: [
      "Depuis la fiche d’un client, « Le faire remplir par le client » crée un lien personnel à lui envoyer. Il marche trente jours ; vous pouvez le remplacer ou le désactiver.",
      "Le client répond sur son téléphone, s’arrête et revient quand il veut. Il ne voit ni projet, ni prix, ni vos notes.",
      "Quand il a terminé, l’accueil de l’administration vous prévient et le projet conseillé est prêt.",
    ],
  },
  {
    numero: "1.8",
    date: "2027-01-02",
    titre: "Les besoins de vos clients",
    administration: [
      "Depuis la fiche d’un client, « Commencer l’entretien » pose les questions une par une, avec lui. Tout s’enregistre au fur et à mesure.",
      "À la fin, un projet est conseillé, avec ses raisons, ses coûts et ce qu’il reste à clarifier. Vous le corrigez, puis vous validez votre proposition.",
      "Vos prix se changent dans « Besoins », puis « Solutions et prix ». Un projet déjà calculé garde les siens.",
    ],
  },
  {
    numero: "1.7.1",
    date: "2026-12-31",
    titre: "La fenêtre « Être rappelé » sur téléphone",
    corrections: ["Ouverte depuis le menu du téléphone, la fenêtre « Être rappelé » n’est plus décalée ni coupée."],
  },
  {
    numero: "1.7",
    date: "2026-12-31",
    titre: "Le site s’installe comme une appli",
    site: ["Sur téléphone, le site s’installe depuis le menu du navigateur. Ouvert depuis son icône, il s’affiche en plein écran, sans barre d’adresse."],
  },
  {
    numero: "1.6.4",
    date: "2026-12-31",
    titre: "Le référencement et la vitesse",
    site: ["Les pages « Sites web » et « Applis sur mesure » disent La Rochelle dès les premiers mots."],
    corrections: [
      "Dans Google, les titres et les textes de présentation ne seront plus coupés.",
      "La vitesse du site chez vos visiteurs est enfin mesurée dans PostHog : elle ne l’était pas.",
    ],
  },
  {
    numero: "1.6.3",
    date: "2026-12-31",
    titre: "Un site plus facile à utiliser au clavier et à l’oreille",
    corrections: [
      "Au clavier, un lien « Aller au contenu » saute le menu.",
      "Au clavier, la démonstration des métiers s’arrête dès qu’on l’atteint.",
      "Les lecteurs d’écran annoncent les envois, les nouveaux onglets et l’étape du devis.",
      "Une capture grossie se parcourt avec les flèches.",
      "Dans l’espace client, une case déjà cochée le reste après une erreur.",
      "Avec un texte agrandi au double, les titres ne sont plus coupés au bord de l’écran.",
      "« Effets allégés » arrête aussi le reflet des lunettes et le caméléon caché.",
    ],
  },
  {
    numero: "1.6.2",
    date: "2026-12-31",
    titre: "Le contrôle de sécurité",
    corrections: [
      "La liste de vos images est réservée à l’administration. Les photos du site, elles, se voient toujours.",
      "Les limites contre les envois en masse sont plus strictes.",
      "La mesure des visites ne transmet plus aucun cookie du site.",
      "Le dernier compte de l’administration ne peut plus être supprimé par erreur.",
    ],
  },
  {
    numero: "1.6.1",
    date: "2026-12-31",
    titre: "Le blog rempli",
    site: ["Douze articles de plus sur le blog.", "La ligne « Brouillon préparé avec une IA… » ne s’affiche plus sous les articles."],
  },
  {
    numero: "1.6",
    date: "2026-12-30",
    titre: "Les versions et les erreurs du site",
    administration: ["Cette page : le numéro de version, les nouveautés et les erreurs du site."],
  },
  {
    numero: "1.5",
    date: "2026-12-30",
    titre: "Un exemple de site pour chaque métier",
    site: [
      "Toucher le site miniature de l’accueil ouvre un vrai site d’exemple, pour onze métiers.",
      "Une page pour essayer son futur site : le visiteur décrit son activité, une ébauche s’affiche.",
      "Sur ordinateur, l’arrivée tient en entier dans l’écran.",
      "« La Rochelle » ouvre la carte.",
      "Le caméléon du bas de page rebondit.",
    ],
  },
  {
    numero: "1.4",
    date: "2026-12-26",
    titre: "Le journal et le lien avec Claude",
    site: ["« Mon journal », des journées racontées en photos.", "Quatre sites d’exemple : paysagiste, restaurant, plombier, location de bateaux."],
    administration: ["Votre Claude peut préparer des brouillons : articles, journal, réalisations, textes et tarifs. Vous seul publiez.", "Les textes et les tarifs ont maintenant un brouillon."],
  },
  {
    numero: "1.3",
    date: "2026-12-26",
    titre: "Dix métiers et la charte graphique",
    site: ["Dix métiers sur l’accueil au lieu de quatre.", "Les réalisations rangées en quatre groupes, avec le statut de chaque projet.", "La page des outils sur mesure réécrite.", "La charte graphique, avec les logos à télécharger."],
  },
  {
    numero: "1.2",
    date: "2026-12-25",
    titre: "Les visites et le portrait",
    site: ["Toucher les lunettes du portrait le change en vraie photo.", "La Rochelle citée sur l’accueil, les offres et « Qui je suis ».", "Un bouton pour ne plus être compté dans les visites."],
    administration: ["Le tableau des visites : combien, d’où, quelles pages."],
  },
  {
    numero: "1.1",
    date: "2026-12-25",
    titre: "Écrire avec l’IA et rester connecté",
    site: ["Un bouton pour remonter en haut de la page."],
    administration: ["Écrire un article avec l’IA, ou coller un texte déjà écrit.", "Les appareils de confiance : 90 jours sans se reconnecter."],
    corrections: ["Les photos envoyées depuis l’administration s’affichent sur le site.", "Un chiffre inventé par l’IA est signalé et bloque la publication."],
  },
  {
    numero: "1.0",
    date: "2026-12-24",
    titre: "Première mise en ligne",
    site: ["L’accueil, les offres, les réalisations, « Qui je suis » et le blog.", "La demande de devis, le rappel et WhatsApp.", "L’espace client : messages, fichiers, devis à signer, avis."],
    administration: ["Les textes, les réalisations, les images et les tarifs, à modifier vous-même.", "Les clients, les devis et les factures.", "La sauvegarde dans votre Drive, à installer une fois."],
  },
];

export const JOURNAL = {
  titre: "Versions",
  enLigne: (numero: string) => `Version ${numero}`,
  depuis: (jour: string) => `Mise en ligne le ${jour}`,
  apercu: "Ceci est un aperçu, pas le site en ligne.",
  code: "Voir le code de cette version",
  erreurs: "Erreurs du site",
  aucune: "Aucune erreur depuis trois mois.",
  erreursAide: "Une erreur isolée n’est pas grave. Si elle revient, copiez-la et collez-la à Claude. Aucune information sur vos clients ou vos visiteurs n’est gardée.",
  fois: (n: number) => (n > 1 ? `${n} fois` : "Une fois"),
  derniere: (quand: string) => `Dernière le ${quand}`,
  copier: "Copier pour Claude",
  reglee: "C’est réglé",
  limites: "Seules les erreurs du serveur sont notées ici, pas celles du téléphone ou de l’ordinateur d’un visiteur.",
  nouveautes: "Nouveautés",
  groupes: { site: "Sur le site", administration: "Dans l’administration", corrections: "Corrigé" },
  sortes: {
    demande: "Une demande de contact a eu un problème à l’enregistrement",
    courriel: "L’e-mail qui annonce une demande n’est pas parti",
    pdf: "Le PDF d’un devis ou d’une facture n’a pas été copié",
    fichiers: "Un fichier supprimé est resté dans le stockage",
    administration: "L’administration n’a pas pu répondre",
    page: "Une page ne s’est pas affichée",
    action: "Un bouton ou un formulaire n’a pas fonctionné",
    adresse: "Une adresse du site n’a pas répondu",
  },
} as const;

export type Sorte = keyof typeof JOURNAL.sortes;
