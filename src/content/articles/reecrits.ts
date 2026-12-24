import { texteRiche, type Article } from ".";

/**
 * Quatre articles du site de novembre, réécrits pour un artisan ou un commerçant, avec leurs sources (accord de Bertrand, 24 décembre 2026).
 * `remplace` est l'adresse de l'ancien brouillon. L'import ne le remplace que si personne n'y a touché.
 * `relu` appartient à Bertrand.
 */
const LU_LE = "2026-12-24";
const commun = { format: "article", publieLe: LU_LE, relu: false, origine: "assiste" } as const;

export const reecrits: readonly (Omit<Article, "couverture"> & { remplace: string })[] = [
  {
    ...commun,
    remplace: "vibe-coding-qualite-architecture",
    slug: "vibe-coding-explique",
    titre: "Le vibe coding : créer un site en parlant à une IA",
    chapo: "On décrit ce que l’on veut, l’IA écrit le code. C’est rapide et souvent bluffant. Mais quelqu’un doit relire avant la mise en ligne.",
    categorie: "ia",
    offreLiee: "sites-web",
    seo: {
      titre: "Le vibe coding expliqué simplement",
      description: "Créer un site ou une appli en parlant à une IA : ce que le vibe coding permet, ses risques de sécurité, et les questions à poser à votre prestataire.",
    },
    corps: texteRiche([
      { p: "Vous écrivez : « Fais-moi une page avec mes horaires et un bouton pour appeler. » Une minute plus tard, la page existe. C’est cela, le vibe coding : dire à une machine ce que l’on veut, au lieu d’écrire le code soi-même." },
      { p: "L’expression vient d’Andrej Karpathy, l’un des fondateurs d’OpenAI. Il l’a lancée en février 2025, et le dictionnaire anglais Collins en a fait son expression de l’année." },
      { h2: "Ce que cela change vraiment" },
      {
        ul: [
          "Une idée se voit tout de suite. On discute devant un vrai écran, pas devant un document.",
          "Un petit outil interne devient possible : un suivi de stock, un calcul de devis, un planning.",
          "Une correction simple prend moins de temps.",
        ],
      },
      { h2: "Là où ça coince" },
      { p: "Un site peut être joli et mal protégé. En juillet 2025, la société de sécurité Veracode a testé plus de 100 IA : 45 % des morceaux de code produits contenaient une faille connue." },
      { p: "Le problème ne se voit pas à l’écran. La page marche, le formulaire aussi. Mais les coordonnées de vos clients peuvent être mal rangées, ou un mot de passe rester lisible dans le code." },
      { encadre: "Pour essayer une idée, amusez-vous. Dès que le site reçoit des données de clients, faites-le relire par quelqu’un dont c’est le métier." },
      { h2: "Comment je m’en sers" },
      { p: "Des agents IA écrivent une grande partie de mon code, sous ma direction. Je conçois, je relis et je teste. Et c’est moi qui réponds du résultat, pas la machine." },
      { h2: "Trois questions à poser à votre prestataire" },
      {
        ol: [
          "Utilisez-vous une IA, et qui relit ce qu’elle écrit ?",
          "Où sont enregistrées les données de mes clients ?",
          "Si quelque chose casse, qui répare ?",
        ],
      },
      { p: "Se servir d’une IA n’est pas un défaut. Ne pas savoir répondre à ces questions en est un. Pour voir ma façon de travailler, passez par la page [Sites web](/sites-web)." },
    ]),
    sources: [
      { titre: "Konbini : le vibe coding, expression de l’année du dictionnaire Collins", adresse: "https://www.konbini.com/internet/mais-cest-quoi-le-vibe-coding-expression-de-lannee-du-tres-serieux-dictionnaire-collins/", consulteLe: LU_LE },
      { titre: "IBM : les risques du vibe coding", adresse: "https://www.ibm.com/fr-fr/think/insights/vibe-coding-security-risks", consulteLe: LU_LE },
      { titre: "Veracode : étude 2025 sur le code écrit par des IA (en anglais)", adresse: "https://www.veracode.com/blog/genai-code-security-report/", consulteLe: LU_LE },
    ],
  },
  {
    ...commun,
    remplace: "cloud-public-vs-slm-local",
    slug: "ia-en-local-ou-en-ligne",
    titre: "IA en ligne ou sur votre ordinateur : laquelle choisir ?",
    chapo: "En ligne, l’IA est plus forte, mais vos textes partent chez un fournisseur. Sur votre ordinateur, ils restent chez vous. Voici comment choisir.",
    categorie: "ia",
    offreLiee: "outils-sur-mesure",
    seo: {
      titre: "IA en ligne ou en local : comment choisir",
      description: "ChatGPT ou une IA installée sur votre ordinateur ? Confidentialité, matériel, limites : comment choisir, avec les conseils de la CNIL.",
    },
    corps: texteRiche([
      { p: "Un client vous envoie un long message, et vous aimeriez qu’une IA le résume. Avant de le coller dans ChatGPT, une question compte : où part ce texte ?" },
      { h2: "Deux façons de faire" },
      {
        ul: [
          "En ligne : votre texte part vers les serveurs d’une entreprise, qui renvoie la réponse. C’est le cas de ChatGPT.",
          "En local : l’IA est installée sur votre ordinateur. Le texte n’en sort pas, et cela marche sans Internet.",
        ],
      },
      { h2: "Ce que conseille la CNIL" },
      { p: "La CNIL protège les données personnelles en France. Pour elle, une IA installée chez soi est en général plus sûre. Pour un service grand public, elle donne une règle simple : ne jamais y mettre d’informations confidentielles, comme des données personnelles." },
      { p: "Elle recommande aussi de désactiver la réutilisation de vos échanges par le fournisseur, et de ne jamais recopier une réponse telle quelle." },
      { h2: "Ce qu’il faut pour une IA en local" },
      { p: "Des outils gratuits comme Ollama installent une petite IA sur un ordinateur ordinaire. Avec 8 Go de mémoire, seuls les plus petits modèles tournent bien. Ils résument et reformulent, mais ils inventent plus facilement et ne connaissent pas l’actualité." },
      { encadre: "Une IA en local reste privée tant que vous n’y branchez rien. Une extension ou une recherche sur le web peut de nouveau envoyer vos données dehors." },
      { h2: "Que choisir ?" },
      {
        ul: [
          "Une idée de texte, une annonce, une traduction sans nom : en ligne, c’est plus simple.",
          "Un dossier client, un contrat, une fiche de paie : en local, ou pas d’IA du tout.",
          "Vous hésitez : retirez les noms, les adresses et les montants avant d’envoyer.",
        ],
      },
      { p: "On peut aussi mélanger les deux : une petite IA chez vous pour le courant, une IA en ligne pour le reste. Si vous voulez une appli qui fait ce tri, voyez la page [Applis sur mesure](/outils-sur-mesure)." },
    ]),
    sources: [
      { titre: "CNIL : questions-réponses sur l’utilisation d’une IA générative", adresse: "https://cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative", consulteLe: LU_LE },
      { titre: "Ollama : questions fréquentes (en anglais)", adresse: "https://docs.ollama.com/faq", consulteLe: LU_LE },
      { titre: "LeBigData : une IA locale avec 8 Go de mémoire", adresse: "https://www.lebigdata.fr/seulement-8-go-de-ram-votre-pc-peut-aussi-faire-tourner-une-ia-locale", consulteLe: LU_LE },
    ],
  },
  {
    ...commun,
    remplace: "cybersecurite-2026-ia-quantique",
    slug: "arnaques-en-ligne-petite-entreprise",
    titre: "Faux RIB, faux messages : protéger sa petite entreprise",
    chapo: "Les faux messages sont mieux écrits qu’avant, et les faux RIB se multiplient. Quatre réflexes simples pour vous protéger, et quoi faire si c’est arrivé.",
    categorie: "tech",
    offreLiee: "sites-web",
    seo: {
      titre: "Faux RIB, faux messages : les réflexes qui protègent",
      description: "Faux RIB, messages piégés, comptes piratés : quatre réflexes gratuits pour une petite entreprise, et quoi faire tout de suite si vous êtes victime.",
    },
    corps: texteRiche([
      { p: "Un fournisseur vous écrit : « Nous avons changé de banque, voici notre nouveau RIB. » Le ton est normal, le logo aussi. Vous payez. L’argent part chez un escroc." },
      { h2: "Ce qui augmente" },
      { p: "En 2025, le service public Cybermalveillance.gouv.fr a aidé plus de 500 000 victimes, 20 % de plus qu’en 2024. Les demandes liées aux faux messages ont augmenté de 70 %, et celles liées aux fraudes au virement de 170 %." },
      { h2: "Et l’IA dans tout ça ?" },
      { p: "Elle aide les escrocs à mieux connaître leur cible et à écrire des messages crédibles. L’agence française de cybersécurité, l’ANSSI, l’a constaté en février 2026. Elle précise qu’aucune IA ne menait alors seule une attaque du début à la fin." },
      { p: "Conséquence pratique : une faute d’orthographe ne suffit plus pour repérer un piège." },
      { h2: "Quatre réflexes" },
      {
        ol: [
          "Un nouveau RIB ? Appelez la personne au numéro que vous avez déjà, jamais à celui du message.",
          "Activez la double authentification sur votre messagerie : un code en plus du mot de passe. C’est la porte d’entrée de tout le reste.",
          "Un mot de passe différent par compte, d’au moins 12 caractères. Un coffre-fort de mots de passe les retient pour vous.",
          "Faites les mises à jour, et gardez une copie de vos fichiers sur un disque débranché.",
        ],
      },
      { encadre: "Un message vous presse de payer, ou vous demande de garder le secret ? Arrêtez tout et appelez." },
      { h2: "Si c’est déjà arrivé" },
      {
        ol: [
          "Appelez votre banque tout de suite, pour tenter de bloquer le virement.",
          "Prévenez la personne imitée : sa messagerie est peut-être piratée.",
          "Gardez les messages et les factures, puis portez plainte.",
          "Allez sur [17Cyber.gouv.fr](https://17cyber.gouv.fr) : c’est gratuit, ouvert jour et nuit, et vous pouvez parler à un policier ou à un gendarme.",
        ],
      },
      { p: "Votre site compte aussi : il garde parfois les demandes de vos clients. Je vous explique comment je construis les miens sur la page [Sites web](/sites-web)." },
    ]),
    sources: [
      { titre: "Cybermalveillance.gouv.fr : chiffres 2025", adresse: "https://www.cybermalveillance.gouv.fr/medias/2026/03/CP-RA2026.pdf", consulteLe: LU_LE },
      { titre: "ANSSI : l’IA générative face aux attaques informatiques", adresse: "https://cyber.gouv.fr/actualites/synthese-de-la-menace-sur-lia-generative-face-aux-attaques-informatiques/", consulteLe: LU_LE },
      { titre: "ANSSI : 10 règles d’or en matière de sécurité numérique", adresse: "https://cyber.gouv.fr/securisation/10-regles-or-securite-numerique/", consulteLe: LU_LE },
      { titre: "Institut national de la consommation : fraude au virement, que faire ?", adresse: "https://www.inc-conso.fr/content/fraude-au-virement-ou-faux-rib-que-faire-avec-cybermalveillancegouvfr", consulteLe: LU_LE },
      { titre: "Gouvernement : 17Cyber, le guichet unique des victimes", adresse: "https://www.info.gouv.fr/actualite/17cyber-gouv-fr-le-guichet-unique-pour-les-victimes-de-cybermalveillance", consulteLe: LU_LE },
    ],
  },
  {
    ...commun,
    remplace: "agents-ia-autonomes-2026",
    slug: "agents-ia-petite-entreprise",
    titre: "Les agents IA : une aide pour une petite entreprise ?",
    chapo: "Un agent IA ne se contente pas de répondre : il agit à votre place. Utile pour préparer un travail, risqué si on lui laisse toutes les clés.",
    categorie: "ia",
    offreLiee: "outils-sur-mesure",
    seo: {
      titre: "Agents IA : utiles pour une petite entreprise ?",
      description: "Ce qu’un agent IA sait faire, ce qu’il rate encore, et les règles de prudence avant de lui confier votre messagerie ou vos fichiers.",
    },
    corps: texteRiche([
      { p: "Vous demandez à une IA : « Écris une relance pour ce devis. » Elle vous donne un texte. Un agent va plus loin : il cherche les devis sans réponse, prépare les relances, et peut même les envoyer." },
      { p: "La différence tient en un mot : il agit. Il ouvre des fichiers, remplit des pages, envoie des messages." },
      { h2: "Où en est-on ?" },
      { p: "Un test mesure cela sur 240 vraies missions de freelances. En octobre 2025, la meilleure IA en réussissait 2,5 % aussi bien qu’un professionnel. En novembre 2026, Claude Fable 5.2 a atteint 41,3 %, selon son fabricant." },
      { p: "Le progrès est énorme. Cela veut aussi dire que plus d’une mission sur deux n’est pas au niveau. Et ce test ne compte ni les échanges avec un client, ni le travail en équipe." },
      { h2: "Ce qu’on peut lui confier" },
      {
        ul: [
          "Préparer : trier des demandes, remplir un tableau, écrire un brouillon de réponse.",
          "Surveiller : repérer un devis sans réponse ou une facture en retard.",
          "Résumer : une longue conversation, un compte rendu de chantier.",
        ],
      },
      { p: "Le point commun : vous relisez avant que quoi que ce soit ne parte." },
      { h2: "Les clés à ne pas donner" },
      { p: "En avril 2026, le centre d’alerte de l’État sur la cybersécurité, le CERT-FR, a mis en garde contre les agents installés sur un ordinateur de travail. Ils peuvent laisser fuir des données ou en effacer. Un message piégé peut aussi leur donner de faux ordres." },
      {
        ul: [
          "Ne lui ouvrez que ce dont il a besoin, pas toute votre messagerie.",
          "Gardez pour vous les paiements, les envois et les suppressions.",
          "Essayez d’abord avec de faux dossiers.",
        ],
      },
      { encadre: "Une tâche qui se répète toujours de la même façon n’a pas besoin d’un agent. Une petite appli la fait à chaque fois pareil." },
      { h2: "Attention aux promesses" },
      { p: "Le cabinet Gartner prévoit que plus de 40 % des projets d’agents IA seront abandonnés d’ici fin 2027 : trop chers, pas assez utiles ou mal protégés. Il note aussi que beaucoup de vendeurs appellent « agent » un simple robot de discussion." },
      { p: "Partez donc du travail qui vous pèse, pas de l’outil. Si vous voulez en parler, voyez la page [Applis sur mesure](/outils-sur-mesure)." },
    ]),
    sources: [
      { titre: "Anthropic : annonce de Claude Fable 5.2 (en anglais)", adresse: "https://www.anthropic.com/claude-fable-and-mythos-5-2", consulteLe: LU_LE },
      { titre: "JobRoute : ce que mesure le Remote Labor Index (en anglais)", adresse: "https://www.jobroute.ai/blog/claude-fable-5-2-remote-labor-index-what-it-measures", consulteLe: LU_LE },
      { titre: "CERT-FR : les agents IA sur les postes de travail", adresse: "https://cert.cyber.gouv.fr/actualite/CERTFR-2026-ACT-016", consulteLe: LU_LE },
      { titre: "Gartner : plus de 40 % des projets d’agents abandonnés d’ici 2027 (en anglais)", adresse: "https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027", consulteLe: LU_LE },
    ],
  },
];
