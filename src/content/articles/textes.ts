import { texteRiche, type Article } from ".";

/**
 * Premiers articles. Au premier import, ils deviennent des brouillons dans l'administration : ensuite, tout se passe là-bas.
 * Chaque chiffre vient d'une page citée dans `sources`, ou de la grille de `src/content/tarifs`.
 * `relu` appartient à Bertrand.
 */
const image = (nom: string, alt: string) => ({ fichier: `/media/blog/${nom}.webp`, alt, largeur: 1600, hauteur: 900 });
const LU_LE = "2026-12-24";

export const articles: readonly Article[] = [
  {
    format: "article",
    slug: "prix-site-internet-artisan",
    titre: "Combien coûte un site internet pour un artisan ?",
    chapo: "De 750 € pour une page à 3 500 € ou plus en agence. Voici ce qui fait varier le prix, et ce qu’il faut vérifier avant de signer.",
    categorie: "web",
    couverture: image("site-artisan", "Modèle de site de paysagiste, avec un bouton pour demander un devis"),
    publieLe: "2026-12-24",
    relu: false,
    origine: "assiste",
    offreLiee: "sites-web",
    seo: {
      titre: "Prix d’un site internet pour un artisan en 2026",
      description: "Une page dès 750 €, un site complet autour de 1 200 €, plus en agence : ce qui fait le prix d’un site d’artisan, et les questions à poser avant de signer.",
    },
    corps: texteRiche([
      { h2: "Les prix que l’on trouve" },
      { p: "Le même mot, « site », désigne des travaux très différents. C’est pour cela que les écarts surprennent." },
      {
        ul: [
          "En agence : la moitié des sites vitrines coûtent plus de 3 500 €, d’après les 380 projets relevés par La Fabrique du Net.",
          "Avec un indépendant : de 1 000 à 4 000 € environ, selon Codeur.com.",
          "Chez moi : 750 € pour un site d’une page, 1 200 € pour quatre pages.",
        ],
      },
      { p: "Une agence n’est pas « trop chère » : elle fait travailler plusieurs personnes. Un artisan seul n’en a pas toujours besoin." },
      { h2: "Ce qui fait monter le prix" },
      {
        ul: [
          "Le nombre de pages. Une seule suffit souvent pour commencer : votre métier, votre zone, vos photos, votre numéro.",
          "Les textes et les photos. S’il faut tout créer, cela prend du temps.",
          "Ce que le site fait tout seul : prendre un rendez-vous, préparer un devis, ouvrir un espace client.",
        ],
      },
      { p: "Une option n’est utile que si elle vous évite du travail. Si trois clients par mois demandent un rendez-vous, le téléphone suffit." },
      { h2: "Les frais qui reviennent chaque année" },
      { p: "Le nom de domaine est votre adresse, par exemple votre-entreprise.fr. Comptez environ 15 € par an. L’hébergement est la place du site sur Internet : de 0 à 20 € par mois pour un site d’artisan." },
      { encadre: "Demandez le prix de la première année, puis celui des suivantes. Un petit prix de départ peut cacher un abonnement." },
      { h2: "Quatre questions avant de signer" },
      {
        ol: [
          "Le nom de domaine est-il enregistré à mon nom ?",
          "Si je change de prestataire, est-ce que je garde le site ?",
          "Qui modifie un texte ou un prix, et combien cela coûte-t-il ?",
          "Le site a-t-il été essayé sur un téléphone ?",
        ],
      },
      { p: "Une réponse claire à ces quatre questions compte plus qu’une remise. Pour comparer, mes tarifs sont sur la page [Sites web](/sites-web)." },
    ]),
    sources: [
      { titre: "La Fabrique du Net : création de site vitrine", adresse: "https://www.lafabriquedunet.fr/creation-site-vitrine/", consulteLe: LU_LE },
      { titre: "Codeur.com : quel est le prix d’un site vitrine ?", adresse: "https://www.codeur.com/pages/quel-prix-site-vitrine", consulteLe: LU_LE },
    ],
  },
  {
    format: "article",
    slug: "etre-trouve-sur-google-la-rochelle",
    titre: "Être trouvé sur Google à La Rochelle : par où commencer",
    chapo: "Commencez par votre fiche Google, elle est gratuite. Ensuite, un site qui dit clairement ce que vous faites et où. Le reste vient après.",
    categorie: "web",
    couverture: image("la-rochelle", "Le pont de l’île de Ré, près de La Rochelle, au coucher du soleil"),
    publieLe: "2026-12-23",
    relu: false,
    origine: "assiste",
    offreLiee: "sites-web",
    seo: {
      titre: "Être trouvé sur Google à La Rochelle",
      description: "Fiche Google, avis, pages claires : les premières étapes gratuites pour qu’un client de La Rochelle vous trouve, d’après les conseils de Google.",
    },
    corps: texteRiche([
      { p: "Quelqu’un cherche « plombier La Rochelle » sur son téléphone. Google lui montre une carte avec quelques entreprises, puis des sites. Vous pouvez agir sur les deux." },
      { h2: "Comment Google choisit" },
      { p: "Pour la carte, Google explique qu’il regarde trois choses." },
      {
        ul: [
          "La pertinence : votre fiche correspond-elle à la recherche ?",
          "La distance : êtes-vous près de la personne qui cherche ?",
          "La notoriété : parle-t-on de vous, avez-vous des avis ?",
        ],
      },
      { p: "Vous ne pouvez pas changer la distance. Les deux autres se travaillent. Et Google précise qu’on ne peut pas payer pour monter dans ce classement." },
      { h2: "Étape 1 : la fiche Google" },
      {
        ol: [
          "Créez la fiche de votre entreprise, ou récupérez-la si elle existe déjà, puis validez-la.",
          "Choisissez la bonne catégorie. « Couvreur » dit plus que « entreprise de bâtiment ».",
          "Remplissez tout : horaires, téléphone, adresse si vous recevez du public.",
          "Ajoutez de vraies photos de votre travail.",
        ],
      },
      { h2: "Étape 2 : les avis" },
      { p: "Demandez un avis à la fin d’un chantier ou d’une vente, quand le client est content. Répondez à chacun, même en une phrase. Google tient compte du nombre d’avis et des notes." },
      { h2: "Étape 3 : un site qui parle comme vos clients" },
      { p: "Écrivez les mots que vos clients emploient. Ils cherchent « fuite toiture », pas « traitement de l’étanchéité ». Donnez à chaque page un titre clair, avec votre métier et votre ville." },
      { p: "Inutile d’écrire des pages interminables : Google dit que la longueur d’un texte ne compte pas pour le classement." },
      { h2: "Combien de temps faut-il ?" },
      { p: "Selon Google, un changement peut agir en quelques heures ou en plusieurs mois. Attendez quelques semaines avant de juger." },
      { encadre: "Personne ne peut garantir la première place : c’est Google qui l’écrit. Si on vous la promet, passez votre chemin." },
      { p: "La fiche et les avis, vous pouvez vous en occuper vous-même dès ce soir. Pour le site, je règle ces bases avec vous : voyez la page [Sites web](/sites-web)." },
    ]),
    sources: [
      { titre: "Google : améliorer votre classement local", adresse: "https://support.google.com/business/answer/7091?hl=fr-CA", consulteLe: LU_LE },
      { titre: "Google : bien débuter en référencement naturel", adresse: "https://developers.google.com/search/docs/basics/optimize-your-site?hl=fr", consulteLe: LU_LE },
      { titre: "Google : avez-vous besoin d’un référenceur ?", adresse: "https://developers.google.com/search/docs/fundamentals/do-i-need-seo?hl=fr", consulteLe: LU_LE },
    ],
  },
  {
    format: "article",
    slug: "james-webb-galaxie-lointaine",
    titre: "James Webb a vu une galaxie que personne n’attendait",
    chapo: "Elle brillait déjà 280 millions d’années après le Big Bang. Trop tôt, et trop fort, pour ce que l’on croyait savoir.",
    categorie: "cosmos",
    couverture: {
      ...image("univers-lointain", "Des milliers de galaxies sur un fond noir, photographiées par le télescope James Webb"),
      credit: "NASA, ESA, CSA, STScI, R. Naidu (MIT), J. DePasquale (STScI), CC BY 4.0, recadrée",
      creditLien: "https://esawebb.org/images/weic2603c/",
    },
    publieLe: "2026-12-22",
    relu: false,
    origine: "assiste",
    seo: {
      titre: "James Webb et la galaxie MoM-z14, expliqués simplement",
      description: "Le télescope James Webb a confirmé une galaxie vue 280 millions d’années après le Big Bang. Pourquoi elle surprend les astronomes, en mots simples.",
    },
    corps: texteRiche([
      { p: "Regarder loin dans l’espace, c’est regarder dans le passé. La lumière met du temps à venir jusqu’à nous. Celle de la galaxie MoM-z14 a voyagé environ 13,5 milliards d’années, presque tout l’âge de l’univers." },
      { h2: "Ce que Webb a vu" },
      { p: "Le 28 janvier 2026, les agences spatiales ont annoncé la confirmation de sa distance. On voit cette galaxie telle qu’elle était 280 millions d’années après le Big Bang. L’univers a 13,8 milliards d’années : ramené à une vie de 80 ans, ce serait un enfant d’à peine vingt mois." },
      { h2: "Pourquoi c’est surprenant" },
      { p: "On imaginait un jeune univers sombre, avec de petites galaxies. MoM-z14 est très lumineuse, et elle n’est pas seule. D’après l’équipe de recherche, ces galaxies brillantes sont 100 fois plus nombreuses que ce que la théorie prévoyait avant le lancement de Webb." },
      { p: "Autre surprise : elle contient beaucoup d’azote. Cet élément se fabrique dans les étoiles. Or il ne s’était pas passé assez de temps pour que plusieurs générations d’étoiles en produisent autant. Les chercheurs pensent à des étoiles géantes, bien plus massives que celles d’aujourd’hui. C’est une piste, pas encore une preuve." },
      { h2: "Comment mesure-t-on une telle distance ?" },
      { p: "L’univers grandit et étire la lumière qui le traverse. Plus elle vient de loin, plus elle tire vers le rouge, puis vers l’infrarouge, que nos yeux ne voient pas. Webb est fait pour cette lumière-là. L’un de ses instruments la décompose, comme un prisme, et l’étirement donne la distance." },
      { encadre: "Une photo ne suffit pas : une galaxie proche et rouge peut ressembler à une galaxie lointaine. C’est l’analyse de la lumière qui tranche." },
      { h2: "Et maintenant ?" },
      { p: "Le Big Bang n’est pas remis en cause. Ce qui change, c’est l’histoire des premières galaxies : elles ont grandi plus vite que prévu, et il faut comprendre pourquoi." },
    ]),
    sources: [
      { titre: "ESA/Webb : annonce du 28 janvier 2026 (en anglais)", adresse: "https://esawebb.org/news/weic2603/", consulteLe: LU_LE },
      { titre: "NASA : la même annonce (en anglais)", adresse: "https://science.nasa.gov/missions/webb/nasa-webb-pushes-boundaries-of-observable-universe-closer-to-big-bang", consulteLe: LU_LE },
    ],
  },
  {
    format: "article",
    slug: "ia-dans-votre-telephone",
    titre: "L’IA entre dans votre téléphone, et ça change quoi ?",
    chapo: "Certaines IA marchent maintenant sans Internet, dans le téléphone. Vos textes n’en sortent pas, mais elles sont moins puissantes.",
    categorie: "ia",
    publieLe: "2026-12-21",
    relu: false,
    origine: "assiste",
    offreLiee: "outils-sur-mesure",
    seo: {
      titre: "L’IA dans le téléphone : ce que ça change pour vous",
      description: "Résumer, corriger ou traduire sans envoyer vos textes sur Internet : comment marche l’IA dans le téléphone, et ses limites pour une petite entreprise.",
    },
    corps: texteRiche([
      { p: "Quand vous écrivez à ChatGPT, votre question part vers de gros ordinateurs, qui renvoient la réponse. On appelle cela le cloud. Depuis peu, une partie de ce travail peut se faire dans le téléphone lui-même." },
      { h2: "Ce qui existe déjà" },
      { p: "Sur certains téléphones Android récents, Google installe une petite IA nommée Gemini Nano. Les applis peuvent s’en servir pour résumer, corriger ou reformuler un texte, ou décrire une image. Elle marche sans réseau." },
      { p: "Apple fait les deux. Une partie des demandes reste sur l’appareil. Quand il faut plus de puissance, le téléphone peut interroger un serveur d’Apple, qui dit ne pas garder les données." },
      { h2: "Ce que vous y gagnez" },
      {
        ul: [
          "La discrétion : un devis ou un message de client peut être résumé sans quitter le téléphone.",
          "Le réseau : cela marche aussi dans une cave ou sur un chantier mal couvert.",
          "Le coût : l’appli ne paie pas un service à chaque question.",
        ],
      },
      { h2: "Les limites" },
      { p: "Il faut un appareil récent. L’IA du téléphone traite des textes assez courts et se débrouille moins bien sur les questions difficiles. Et comme toutes les autres, elle peut se tromper avec assurance." },
      { encadre: "Avant de coller le dossier d’un client dans une IA, posez une question : est-ce que ce texte part sur Internet ? Si vous ne savez pas, retirez les noms." },
      { h2: "Pour une petite entreprise" },
      { p: "Pas besoin de changer de téléphone pour cela. Commencez par une tâche simple qui vous prend du temps, comme résumer un long message ou corriger une réponse. Si une petite appli peut s’en charger pour vous, c’est le sujet de la page [Applis sur mesure](/outils-sur-mesure)." },
    ]),
    sources: [
      { titre: "Google : Gemini Nano sur Android (en anglais)", adresse: "https://developer.android.com/ai/gemini-nano", consulteLe: LU_LE },
      { titre: "Google : les fonctions d’IA sur l’appareil", adresse: "https://developers.google.com/ml-kit/genai?hl=fr", consulteLe: LU_LE },
      { titre: "Apple : Apple Intelligence et confidentialité (en anglais)", adresse: "https://www.apple.com/ie/legal/privacy/data/en/intelligence-engine/", consulteLe: LU_LE },
    ],
  },
];
