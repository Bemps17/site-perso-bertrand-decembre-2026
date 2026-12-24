/**
 * Pages légales. Les marqueurs `[À FOURNIR : …]` attendent Bertrand :
 * tant qu'il en reste un, ces pages ne partent pas en production.
 */
type Page = {
  titre: string;
  description: string;
  sections: readonly { titre: string; textes: readonly string[] }[];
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
      textes: ["Ce site ne dépose aucun cookie. PostHog compte les visites et les clics en Europe, sans nom, sans numéro et sans e-mail. Vos choix d’affichage (clair, sombre, effets allégés) restent sur votre appareil."],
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
