/** Parcours repris des textes et du CV de Bertrand. Ses employeurs ne sont pas nommés. */
export const aPropos = {
  titre: "Qui je suis",
  recherche: "Bertrand Fouquet, designer et développeur web freelance",
  description:
    "Bertrand Fouquet, UI/UX designer et développeur web freelance à La Rochelle, après plus de dix ans de vente, de marchés et de logistique.",
  intro: "Je dessine et je développe des sites et des applis, à La Rochelle ou à distance.",
  suite:
    "Je suis venu au web après plus de dix ans sur le terrain : la vente, les marchés, la logistique. J’y ai appris à écouter avant de proposer.",
  portrait: "Portrait de Bertrand Fouquet, crâne rasé, barbe grisonnante et lunettes, en costume sombre et cravate rouge",
  photo: "Le pont de l’île de Ré, au coucher du soleil",
  avantages: {
    titre: "Ce que ça change pour vous",
    liste: [
      { icone: "clients", titre: "Je connais votre côté du comptoir", texte: "J’ai vendu, tenu des marchés et organisé des tournées. Je pars de votre journée, pas de la technique." },
      { icone: "rappel", titre: "Vous parlez toujours à moi", texte: "Le dessin, le développement et la mise en ligne passent par la même personne, du premier appel à la fin." },
      { icone: "autre", titre: "L’IA écrit, je réponds du résultat", texte: "Des agents IA écrivent une grande partie du code sous ma direction. Je conçois, je relis et je teste." },
      { icone: "formation", titre: "Je m’adapte, et j’explique", texte: "Les outils changent vite, l’IA surtout. Je les essaie sur mes propres projets, puis je vous montre ceux qui vous servent." },
    ],
  },
  parcours: {
    titre: "Mon parcours",
    etapes: [
      { dates: "Aujourd’hui", titre: "Designer et développeur web freelance", texte: "Des sites, des applis sur mesure et des outils reliés à l’IA." },
      { dates: "2025", titre: "Vente et conseil par téléphone", texte: "Présenter des offres numériques à des entreprises, puis accompagner les adhérents d’une mutuelle." },
      { dates: "2023 à 2024", titre: "Transport et collecte", texte: "Installer des outils informatiques dans des camions, puis organiser les tournées." },
      { dates: "2023", titre: "Formation d’infographiste et designer web", texte: "Une certification de niveau 5, avec une alternance en agence." },
      { dates: "2017 à 2021", titre: "Responsable de tournée sur les marchés", texte: "Une équipe de quatre personnes, les prix et les chiffres à suivre." },
      { dates: "2016 à 2017", titre: "Infographiste à mon compte", texte: "Des logos, des imprimés et des animations pour de petites entreprises." },
      { dates: "2007 à 2012", titre: "Commercial auprès des entreprises", texte: "De la prospection et de la vente en Charente-Maritime et dans les départements voisins." },
    ],
  },
  outils: {
    titre: "Mes outils",
    texte: "Figma, Photoshop et Illustrator pour dessiner. React, Next.js, TypeScript et PostgreSQL pour construire. WordPress quand il convient mieux.",
  },
} as const;
