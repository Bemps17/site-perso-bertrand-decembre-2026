import type { Besoin } from "@/content/generateur";

export type Famille = {
  cle: string;
  /** Débuts de mots, sans accent, qui rattachent une activité à cette famille. */
  mots: readonly string[];
  /** Assez sombre pour porter du texte blanc : vérifié par `generateur.test.ts`. */
  couleur: string;
  titre: string;
  intro: string;
  services: readonly (readonly [nom: string, texte: string])[];
  /** Cochés d'avance, le visiteur peut tout changer. */
  besoins: readonly Besoin[];
  photos: readonly (readonly [fichier: string, description: string])[];
};

/** Photos Pexels, sauf celles du paysagiste (voir `public/exemples/paysagiste`). */
const photos = (nom: string, une: string, deux: string) => [[`/exemples/photos/${nom}-1.webp`, une], [`/exemples/photos/${nom}-2.webp`, deux]] as const;

/** L'ordre compte : la première famille qui reconnaît un mot l'emporte. */
export const familles: readonly Famille[] = [
  {
    cle: "paysagiste",
    mots: ["paysag", "jardin", "espaces verts", "elag", "pepinier", "horticul", "pisciniste"],
    couleur: "#22733f",
    titre: "Votre jardin, repensé",
    intro: "Un extérieur qui vous ressemble, beau en toute saison et facile à entretenir.",
    services: [["Création", "Un plan, des plantes adaptées, un chantier suivi."], ["Entretien", "Tonte, taille et soins, au fil des saisons."], ["Terrasses et allées", "Bois, pierre ou gravier, posés pour durer."], ["Plantations", "Arbres, haies et massifs choisis pour votre sol."]],
    besoins: ["devis", "photos"],
    photos: [["/exemples/paysagiste/accueil.webp", "Jardin fleuri"], ["/exemples/paysagiste/fond.webp", "Allée dans un jardin"]],
  },
  {
    cle: "nature",
    mots: ["apicul", "agricul", "maraich", "vigneron", "viticul", "eleveur", "ferme", "producteur", "miel"],
    couleur: "#5c5a14",
    titre: "Du producteur à votre table",
    intro: "Ce qui pousse en ce moment, où nous trouver, et comment commander.",
    services: [["En ce moment", "Ce que la saison a de meilleur."], ["Vente directe", "Sur place, à qui vient nous voir."], ["Sur commande", "Réservez, c’est prêt à votre passage."], ["Visites", "Venez voir comment on travaille."]],
    besoins: ["commande", "horaires"],
    photos: [["/exemples/paysagiste/fond.webp", "Allée bordée de plantes"], ["/exemples/paysagiste/accueil.webp", "Jardin fleuri"]],
  },
  {
    cle: "boulangerie",
    mots: ["boulang", "patiss", "chocolat", "confiser", "glacier", "biscuit"],
    couleur: "#9a4f0d",
    titre: "Le pain sort du four",
    intro: "Pétri ici, cuit ici. Réservez avant de passer, c’est prêt quand vous arrivez.",
    services: [["Pains", "Tradition, campagne, céréales."], ["Viennoiseries", "Croissants et brioches du matin."], ["Pâtisseries", "Tartes, éclairs, gâteaux à partager."], ["Sur commande", "Anniversaires, fêtes et grandes tablées."]],
    besoins: ["commande", "horaires"],
    photos: photos("boulangerie", "Pains dorés sur un comptoir de boulangerie", "Baguettes et petits pains dans des paniers"),
  },
  {
    cle: "restaurant",
    mots: ["restau", "bistro", "brasserie", "traiteur", "pizz", "creper", "cafe", "bar ", "bars ", "food", "cuisinier", "chef a domicile", "snack", "burger", "salon de the"],
    couleur: "#a83232",
    titre: "À table, tout simplement",
    intro: "Une carte courte, des produits de saison, et une table qui vous attend.",
    services: [["Entrées", "De saison, à partager ou pas."], ["Plats", "La viande, le poisson et l’assiette sans viande."], ["Desserts", "Faits ici, chaque matin."], ["Groupes", "Repas de famille et tables d’entreprise."]],
    besoins: ["rendez-vous", "prix", "horaires"],
    photos: [["/exemples/restaurant/salle.webp", "Salle de restaurant"], ["/exemples/restaurant/plat.webp", "Un plat dressé"], ["/exemples/restaurant/dessert.webp", "Un dessert"]],
  },
  {
    cle: "bateaux",
    mots: ["bateau", "nautis", "nautique", "voilier", "voile", "skipper", "peche en mer", "kayak", "surf", "paddle", "plongee"],
    couleur: "#0b6170",
    titre: "Prenez la mer",
    intro: "Une heure ou la journée, seul à la barre ou accompagné.",
    services: [["Sans permis", "Une mise en main, et vous partez."], ["Avec skipper", "Vous profitez, on s’occupe du cap."], ["À la journée", "Le temps d’aller loin et de s’arrêter."], ["En groupe", "Entre amis, en famille ou entre collègues."]],
    besoins: ["rendez-vous", "prix", "photos"],
    photos: [["/exemples/bateaux/accueil.webp", "Bord de mer"], ["/exemples/bateaux/voilier.webp", "Un voilier"], ["/exemples/bateaux/sans-permis.webp", "Un bateau à moteur"]],
  },
  {
    cle: "plombier",
    mots: ["plomb", "chauffag", "climati", "sanitaire", "pompe a chaleur", "ramon"],
    couleur: "#0d63a0",
    titre: "L’eau, le chauffage, sans tracas",
    intro: "Une fuite à réparer ou une installation à changer : dites ce qui se passe, on vous répond.",
    services: [["Dépannage", "Fuites, canalisations bouchées, robinets."], ["Chauffage", "Chaudières, radiateurs et pompes à chaleur."], ["Eau chaude", "Réparation et remplacement du chauffe-eau."], ["Salle de bain", "De la douche à la rénovation complète."]],
    besoins: ["devis", "horaires"],
    photos: [["/exemples/plombier/particuliers.webp", "Intérieur d’une maison"], ["/exemples/plombier/pac.webp", "Unité extérieure d’une pompe à chaleur"]],
  },
  {
    cle: "coiffure",
    mots: ["coiff", "barbier", "barber", "esthet", "ongl", "manucur", "beaute", "maquill", "tatou", "cils", "epilat", "toilett"],
    couleur: "#a92c5f",
    titre: "Un moment pour vous",
    intro: "Prenez rendez-vous en deux touches, venez comme vous êtes.",
    services: [["Première visite", "On prend le temps de parler de vos envies."], ["Soin complet", "Le rendez-vous qui fait du bien."], ["Retouche", "Un passage rapide, entre deux."], ["Grand jour", "Mariage, fête ou photo importante."]],
    besoins: ["rendez-vous", "prix"],
    photos: photos("coiffure", "Salon clair, fauteuils et miroirs ronds", "Poste de coiffage devant un miroir éclairé"),
  },
  {
    cle: "garage",
    mots: ["garag", "mecan", "carross", "auto ", "auto-", "automobil", "moto", "pneu", "velo", "cycle", "controle technique"],
    couleur: "#1f5fa6",
    titre: "On répare, vous roulez",
    intro: "Le problème expliqué clairement, le prix annoncé avant de commencer.",
    services: [["Entretien", "Révision, vidange, niveaux."], ["Freins et pneus", "Contrôle, changement, équilibrage."], ["Diagnostic", "On cherche la panne avant de changer les pièces."], ["Avant un départ", "Une vérification complète, l’esprit tranquille."]],
    besoins: ["rendez-vous", "devis", "horaires"],
    photos: photos("garage", "Mécanicien sous une voiture", "Mécanicien près d’une roue"),
  },
  {
    cle: "batiment",
    mots: ["menuis", "ebenist", "charpent", "macon", "electric", "peintre", "platr", "plaqu", "carrel", "couvreur", "toitur", "facad", "renov", "batiment", "btp", "serrur", "vitri", "isolat", "terrass", "artisan", "cuisiniste", "bricol", "domotiq", "ferronn", "metall"],
    couleur: "#8a4a18",
    titre: "Du travail bien fait, chez vous",
    intro: "Un chantier propre, un interlocuteur, et un prix écrit avant de commencer.",
    services: [["Rénovation", "Redonner vie à ce qui existe."], ["Sur mesure", "Fabriqué et posé pour votre lieu."], ["Réparation", "Remettre en état plutôt que remplacer."], ["Conseil", "Une visite pour savoir par où commencer."]],
    besoins: ["devis", "photos", "avis"],
    photos: photos("batiment", "Artisan au travail dans son atelier", "Outils et copeaux sur un établi"),
  },
  {
    cle: "sante",
    mots: ["kine", "osteo", "infirm", "medec", "dentist", "psych", "sophro", "dietet", "podolog", "orthophon", "sage-femme", "therap", "naturo", "masseu", "massage", "hypno", "reflexo", "veterin", "opticien", "pharmac", "sante"],
    couleur: "#0f6d6d",
    titre: "Un rendez-vous, simplement",
    intro: "Trouvez un créneau, sachez comment venir et quoi apporter.",
    services: [["Première séance", "Faire connaissance et comprendre votre besoin."], ["Suivi", "Avancer à votre rythme, séance après séance."], ["Conseils", "Des gestes simples à garder chez vous."], ["À domicile", "Selon votre situation."]],
    besoins: ["rendez-vous", "horaires"],
    photos: photos("sante", "Soin de l’épaule", "Prise de notes pendant une consultation"),
  },
  {
    cle: "gite",
    mots: ["gite", "chambre", "hotel", "camping", "hebergement", "airbnb", "location saison", "vacances", "tourism", "guide"],
    couleur: "#356348",
    titre: "Posez vos valises",
    intro: "Un lieu calme, un accueil simple, et tout ce qu’il faut savoir avant d’arriver.",
    services: [["Les chambres", "Claires, calmes, prêtes à votre arrivée."], ["Les extérieurs", "De la place pour lire, jouer et dîner dehors."], ["Aux alentours", "Nos adresses et nos balades préférées."], ["Sur place", "Linge, cuisine, parking : tout est dit."]],
    besoins: ["rendez-vous", "photos", "prix"],
    photos: photos("gite", "Chambre claire sous les toits", "Chambre aux murs de pierre"),
  },
  {
    cle: "sport",
    mots: ["sport", "yoga", "pilates", "coach", "danse", "fitness", "gym", "boxe", "judo", "karate", "tennis", "equit", "musicien", "musique", "theatre"],
    couleur: "#a93226",
    titre: "Bougez à votre rythme",
    intro: "Un premier cours pour essayer, un planning clair pour revenir.",
    services: [["Cours d’essai", "Venez voir si ça vous plaît."], ["En groupe", "L’énergie des autres, à votre niveau."], ["En individuel", "Une séance construite pour vous."], ["Stages", "Une demi-journée pour progresser."]],
    besoins: ["rendez-vous", "horaires", "prix"],
    photos: photos("sport", "Cours de yoga en groupe", "Groupe assis sur des tapis de sport"),
  },
  {
    cle: "association",
    mots: ["associat", "asso ", "club", "benevol", "collectif", "ong ", "amicale"],
    couleur: "#a8431a",
    titre: "Rejoignez-nous",
    intro: "Ce qu’on fait, quand on se retrouve, et comment donner un coup de main.",
    services: [["Nos actions", "Ce qu’on fait, près de chez vous."], ["Nos rendez-vous", "Les prochaines dates pour nous rencontrer."], ["Devenir bénévole", "Une heure ou un samedi, tout aide."], ["Nous soutenir", "Un don, du matériel, un partage."]],
    besoins: ["photos", "horaires"],
    photos: photos("association", "Des mains plantent un arbre ensemble", "Des mains posées les unes sur les autres"),
  },
  {
    cle: "boutique",
    mots: ["boutiq", "tabac", "magasin", "commerc", "vetement", "bijou", "fleur", "epicer", "librair", "caviste", "cave", "fromag", "boucher", "poisson", "primeur", "maroquin", "ceram", "potier", "savon", "couturi", "createur", "creatrice", "decorat", "brocant", "antiq", "jouet", "chauss"],
    couleur: "#6540af",
    titre: "Les nouveautés sont là",
    intro: "Regardez, mettez de côté, passez le chercher.",
    services: [["Nouveautés", "Ce qui vient d’arriver."], ["Coups de cœur", "Notre sélection du moment."], ["Idées cadeaux", "Emballées avec soin."], ["Sur commande", "On cherche ce que vous ne trouvez pas."]],
    besoins: ["commande", "horaires", "photos"],
    photos: photos("boutique", "Boutique claire, objets sur des étagères", "Vêtements sur un portant"),
  },
  {
    cle: "conseil",
    mots: ["conseil", "consult", "avocat", "notair", "comptab", "architect", "immobil", "assur", "formateur", "agence", "photograph", "graphis", "freelance", "independant", "informatiq", "secretari", "juridiq", "courtier", "traduct", "redact", "communicat"],
    couleur: "#2b4a7f",
    titre: "Parlons de votre projet",
    intro: "On écoute, on répond clairement, puis on avance ensemble.",
    services: [["Premier échange", "Poser vos questions, sans engagement."], ["Étude", "Un avis clair sur votre situation."], ["Accompagnement", "Un interlocuteur, du début à la fin."], ["À distance", "En visio ou au téléphone, si c’est plus simple."]],
    besoins: ["rendez-vous", "devis", "avis"],
    photos: photos("conseil", "Trois personnes discutent autour d’un ordinateur", "Bureau lumineux, réunion au fond"),
  },
];

/** Une activité que rien ne reconnaît : les mots du visiteur, et des places à remplir. */
export const familleLibre: Famille = {
  cle: "libre",
  mots: [],
  couleur: "#3a4a63",
  titre: "",
  intro: "Ce que vous faites, pour qui, et comment vous joindre : tout est là dès la première page.",
  services: [["Votre premier service", "Une phrase pour dire ce que le client y gagne."], ["Votre deuxième service", "Une phrase simple, sans jargon."], ["Votre troisième service", "Celui qu’on vous demande le plus souvent."]],
  besoins: ["devis", "horaires"],
  photos: [["/exemples/photos/conseil-2.webp", "Une pièce claire et une grande table"]],
};
