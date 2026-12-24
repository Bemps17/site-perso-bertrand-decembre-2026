/**
 * Pages légales. Les marqueurs `[À FOURNIR : …]` attendent Bertrand :
 * tant qu'il en reste un, ces pages ne partent pas en production.
 */
type Page = {
  titre: string;
  description: string;
  sections: readonly { titre: string; textes: readonly string[]; liens?: readonly { href: string; texte: string; credit: string }[] }[];
};

export const mentionsLegales: Page = {
  titre: "Mentions légales",
  description: "Éditeur, hébergeur et propriété du site de Bertrand Fouquet, designer et développeur web à La Rochelle.",
  sections: [
    {
      titre: "Éditeur du site",
      textes: [
        "Bertrand Fouquet, UI/UX designer et développeur web freelance, responsable de la publication.",
        "[À FOURNIR : statut de l’entreprise, SIRET, adresse, téléphone et e-mail]",
      ],
    },
    {
      titre: "Hébergeur",
      textes: ["Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis, vercel.com."],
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
        "Pour un devis : votre nom, votre besoin, l’échéance, et le téléphone ou l’e-mail que vous donnez.",
        "Pour bloquer les envois en série : une empreinte de votre adresse IP, qui change chaque jour et ne permet pas de la retrouver.",
      ],
    },
    {
      titre: "Pourquoi",
      textes: ["Seulement pour vous répondre et préparer votre devis, à votre demande. Vos coordonnées ne sont ni vendues, ni prêtées, ni utilisées pour de la publicité."],
    },
    {
      titre: "Où et combien de temps",
      textes: [
        "Les demandes sont enregistrées en Allemagne, chez Neon. Le site est hébergé par Vercel, une société américaine.",
        "[À FOURNIR : durée de conservation. Proposition : un an après notre dernier échange]",
      ],
    },
    {
      titre: "Mesure d’audience",
      textes: ["Ce site ne dépose aucun cookie. PostHog compte les visites et les clics en Europe, sans nom, sans numéro et sans e-mail. Vos choix d’affichage (clair, sombre, caméléon, effets allégés) restent sur votre appareil."],
    },
    {
      titre: "Vos droits",
      textes: [
        "Vous pouvez demander à voir, corriger ou effacer vos données. Laissez votre numéro avec « Être rappelé », ou écrivez-moi : [À FOURNIR : e-mail de contact].",
        "Si ma réponse ne vous convient pas, vous pouvez écrire à la CNIL, sur cnil.fr.",
      ],
    },
  ],
};
