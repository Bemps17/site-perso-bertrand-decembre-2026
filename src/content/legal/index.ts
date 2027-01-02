/**
 * Pages légales. Les coordonnées de Bertrand se saisissent dans Vercel, pas ici :
 * le dépôt est public, et une adresse retirée du code resterait dans son historique.
 * Lues à la compilation. Tant qu'il en manque, la page le dit simplement : le site est
 * une première version, cachée des moteurs de recherche. Elles sont exigées au lancement.
 */
const { EDITEUR_STATUT: statut, EDITEUR_ADRESSE: adresse, EDITEUR_TELEPHONE: telephone, EDITEUR_EMAIL: email } = process.env;

/** Le bouton existe sur toutes les pages. */
const JOINDRE = "touchez «\u00a0Être rappelé\u00a0» et laissez votre numéro";

type Page = {
  titre: string;
  description: string;
  sections: readonly { titre: string; textes: readonly string[]; liens?: readonly { href: string; texte: string; credit: string }[]; /** Bouton pour ne plus être compté. */ refus?: true }[];
};

export const mentionsLegales: Page = {
  titre: "Mentions légales",
  description: "Éditeur, hébergeur et propriété du site de Bertrand Fouquet, designer et développeur web à La Rochelle.",
  sections: [
    {
      titre: "Éditeur du site",
      textes: [
        "Bertrand Fouquet, designer et développeur web, directeur de la publication.",
        statut || "Ce site est une première version. Mon entreprise n’est pas encore immatriculée : son numéro SIRET s’affichera ici.",
        `Adresse\u00a0: ${adresse || "17000 La Rochelle"}`,
        ...(telephone ? [`Téléphone\u00a0: ${telephone}`] : []),
        ...(email ? [`E-mail\u00a0: ${email}`] : []),
        ...(telephone || email ? [] : [`Pour me joindre, ${JOINDRE}.`]),
      ],
    },
    {
      titre: "Hébergeur",
      textes: ["Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.", "Téléphone\u00a0: +1\u00a0559\u00a0288\u00a07060", "Site\u00a0: vercel.com"],
    },
    {
      titre: "Contenus",
      textes: [
        "Les textes, les images et le code de ce site appartiennent à Bertrand Fouquet, sauf mention contraire. Demandez-moi avant de les réutiliser.",
        "Les captures d’écran montrent des données d’exemple. Aucune personne ni entreprise réelle n’y figure.",
      ],
    },
    {
      titre: "Crédits des images",
      textes: [
        "Dans le blog, l’auteur d’une photo est écrit sous l’image.",
        "Le fond spatial utilise de vraies photos. Je les ai recadrées, assombries, détourées et animées. Leurs auteurs ne soutiennent ni ce site ni mes services.",
        "Les photos de Hubble et de James Webb sont sous licence Creative Commons Attribution 4.0 International. La carte de la Lune est publiée par la NASA.",
        "Les animaux de la forêt sont aussi de vraies photos, prises sur iNaturalist, puis détourées, assombries et animées. Elles sont sous la même licence, sauf le morpho, qui est dans le domaine public.",
      ],
      liens: [
        { href: "https://esawebb.org/images/weic2205a/", texte: "Nébuleuse de la Carène", credit: "NASA, ESA, CSA, and STScI" },
        { href: "https://esahubble.org/images/heic0506a/", texte: "Galaxie du Tourbillon", credit: "NASA, ESA, S. Beckwith (STScI), and The Hubble Heritage Team (STScI/AURA)" },
        { href: "https://esahubble.org/images/heic1917a/", texte: "Saturne", credit: "NASA, ESA, A. Simon (Goddard Space Flight Center), and M.H. Wong (University of California, Berkeley)" },
        { href: "https://esahubble.org/images/heic1914b/", texte: "Jupiter", credit: "NASA, ESA, A. Simon (Goddard Space Flight Center), and M.H. Wong (University of California, Berkeley)" },
        { href: "https://svs.gsfc.nasa.gov/4720", texte: "Lune", credit: "NASA’s Scientific Visualization Studio, CGI Moon Kit" },
        { href: "https://www.inaturalist.org/observations/405491028", texte: "Aras rouges", credit: "© Diogo Luiz" },
        { href: "https://www.inaturalist.org/observations/268607480", texte: "Toucan toco", credit: "© Gabriel Jovêncio Ribeiro" },
        { href: "https://www.inaturalist.org/observations/402021743", texte: "Boa émeraude", credit: "© Guillaume Delaitre" },
        { href: "https://www.inaturalist.org/observations/189390391", texte: "Néphile dorée", credit: "© Lucas Schrader" },
        { href: "https://www.inaturalist.org/observations/332409604", texte: "Morpho", credit: "domaine public (CC0)" },
        { href: "https://creativecommons.org/licenses/by/4.0/deed.fr", texte: "Licence", credit: "Creative Commons Attribution 4.0 International" },
      ],
    },
  ],
};

export const confidentialite: Page = {
  titre: "Confidentialité",
  description: "Ce que ce site garde quand vous me contactez, pourquoi, combien de temps, et comment le faire effacer.",
  sections: [
    {
      titre: "Ce que je garde",
      textes: [
        "Pour vous rappeler : votre numéro et, si vous l’indiquez, le moment qui vous convient.",
        "Pour un devis : votre nom, votre besoin, et le téléphone ou l’e-mail que vous donnez. Si vous les indiquez : votre entreprise, votre budget, l’échéance et l’adresse de votre site actuel.",
        "Si nous échangeons : vos coordonnées et quelques notes sur votre projet.",
        "Dans votre espace client : votre e-mail, vos messages et vos fichiers. Votre mot de passe est chiffré, je ne peux pas le lire.",
        "Si vous remplissez mon questionnaire de projet : vos réponses, et le projet que j’en tire pour vous. Le lien que je vous envoie est personnel et s’arrête au bout de trente jours.",
        "Si vous signez un devis en ligne : votre nom, votre e-mail, la date, votre adresse IP, votre navigateur et le document signé. C’est la preuve de votre accord.",
        "Si vous me laissez un avis ou l’accord de montrer votre logo : ce que vous avez choisi d’afficher, et la date. Vous le retirez vous-même, à tout moment, dans votre espace.",
        "Si je contacte votre entreprise en premier : son nom, son adresse et son activité, tirés de l’annuaire public des entreprises. Dites-le-moi, et je ne vous contacte plus.",
        "Pour bloquer les envois en série : une empreinte de votre adresse IP, qui change chaque jour et ne permet pas de la retrouver.",
      ],
    },
    {
      titre: "Pourquoi",
      textes: [
        "Seulement pour vous répondre et préparer votre devis, à votre demande. Vos coordonnées ne sont ni vendues, ni prêtées, ni utilisées pour de la publicité.",
        "La loi m’y autorise parce que vous me demandez une réponse ou un devis. Pour l’empreinte et la mesure d’audience, je m’appuie sur mon intérêt légitime : protéger le site et l’améliorer. Pour un premier contact entre professionnels, aussi : faire connaître mon activité.",
      ],
    },
    {
      titre: "Qui y a accès",
      textes: [
        "Bertrand Fouquet, responsable de ces données, est le seul à lire vos demandes.",
        "Quatre prestataires les traitent pour moi : Vercel héberge le site, Neon enregistre les demandes, les messages et les fichiers en Allemagne, Resend m’envoie une alerte par e-mail, Google Drive garde mes sauvegardes.",
        "Vercel, Resend et Google sont américains et adhèrent au cadre de protection des données entre l’Union européenne et les États-Unis. Pour Neon, un éventuel accès depuis un autre pays suit les clauses types de la Commission européenne.",
        "Si vous choisissez WhatsApp, vos messages passent aussi par ce service, avec ses propres règles.",
      ],
    },
    {
      titre: "Combien de temps",
      textes: [
        "J’efface votre demande au plus tard un an après notre dernier échange. Elle peut rester quatre mois de plus dans mes sauvegardes, puis elle disparaît.",
        "Si nous travaillons ensemble, je garde vos coordonnées le temps de notre relation. La loi m’impose de garder les factures dix ans. Le devis signé reste avec elles.",
      ],
    },
    {
      titre: "Mesure d’audience",
      textes: ["Ce site ne dépose aucun cookie de mesure ni de publicité. Un seul cookie existe : il garde votre espace client ouvert pendant trente jours, seulement si vous vous y connectez. PostHog compte les visites et les clics en Europe, sans nom, sans numéro et sans e-mail. Pour ne pas compter deux fois la même personne, il calcule une empreinte à partir de l’adresse IP et du navigateur, avec une clé effacée chaque jour. Vercel y ajoute votre ville, estimée d’après l’adresse IP. L’espace client n’est pas mesuré. Vos choix d’affichage (clair, sombre, caméléon, effets allégés) restent sur votre appareil.", "PostHog efface ces mesures au bout d’un an. Vous pouvez aussi refuser d’être compté : votre choix reste sur cet appareil."],
      refus: true,
    },
    {
      titre: "Vos droits",
      textes: [
        "Vous pouvez demander à voir, corriger, récupérer ou effacer vos données, à en limiter l’usage, ou vous y opposer.",
        `${email ? `Écrivez-moi : ${email}` : `Pour cela, ${JOINDRE}`}. Je vous réponds sous un mois.`,
        "Si ma réponse ne vous convient pas, vous pouvez écrire à la CNIL, sur cnil.fr.",
      ],
    },
  ],
};
