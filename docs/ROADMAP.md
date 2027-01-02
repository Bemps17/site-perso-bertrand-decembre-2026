# Roadmap

Ordre voulu : d'abord un socle et le choix visuel, puis un accueil qui récolte des contacts, puis le reste. Un lot = une branche = une PR. Un lot terminé porte ✓ après son numéro. Les modèles sont des conseils, expliqués dans [AGENTS.md](AGENTS.md).

## Phase 0 : cadrage

- [x] Bilan des dépôts, règles, documents, skills, roadmap
- [x] Relecture par Bertrand

## Phase 1 : socle et choix visuel

| Lot | Travail | Rôle et modèle | Dossiers | Après | Terminé quand |
|---|---|---|---|---|---|
| 1.1 ✓ | Projet Next.js, couleurs, polices, CI, en-têtes de sécurité, `.env.example`, aperçu Vercel en `noindex`, fonctions à Francfort | integrateur, Sonnet | racine, `src/app`, `src/components/ui` | | la CI passe, l'aperçu s'ouvre sur téléphone, page vide dans les budgets |
| 1.2 ✓ | Deux prototypes du premier écran : « Lever de soleil », « Atelier en orbite » | scene-3d, Opus | `src/scene`, `src/app/prototypes` | 1.1 | deux adresses à comparer, niveaux allégé et fixe compris, mesures notées |
| 1.3 ✓ | Fiches des 7 réalisations : à qui, quel problème, liens testés, captures retenues | contenu, Haiku | `src/content/realisations`, `public/media` | 1.1 | chaque fiche est complète ou marquée `[À FOURNIR]` |

1.2 et 1.3 avancent ensemble.

**Point avec Bertrand : il choisit un prototype sur son téléphone.** Les prototypes sont retirés ensuite.

## Phase 2 : accueil et contact

| Lot | Travail | Rôle et modèle | Dossiers | Après | Terminé quand |
|---|---|---|---|---|---|
| 2.1 ✓ | Base Neon neuve à Francfort. Être rappelé et WhatsApp : fenêtre, action serveur, enregistrement, e-mail, protection contre les robots. **Construit.** L'e-mail est branché en phase 5, à la demande de Bertrand | integrateur, Sonnet | `src/components/contact`, `src/lib/contact` | 1.1 | une demande de test arrive par e-mail et en base ; elle est gardée si l'e-mail échoue ; parcours testé au clavier |
| 2.2 | Scène finale : trois niveaux, défilement, image fixe. **Fait** : premier écran, effacement derrière les textes, arrêt hors écran, coucher de soleil en bas de page. Reste, si Bertrand le souhaite : la côte de La Rochelle de nuit à la fin | scene-3d, Opus | `src/scene` | choix | budgets tenus en mobile, bascule vers l'image fixe testée |
| 2.3 | PostHog : événements et test contre les données personnelles. **Fait.** Activé en ligne le 25 décembre 2026 | integrateur, Sonnet | `src/lib/mesure` | 2.1 | chaque événement déjà posé est vu une fois dans PostHog |
| 2.4 ✓ | Textes de l'accueil, trois propositions de titre | redacteur, Sonnet | `src/content/accueil` | 1.3 | plafonds de mots tenus, rien d'inventé |
| 2.5 ✓ | Sections de l'accueil, bouton « Voir mes tarifs », barre mobile | integrateur, Sonnet | `src/components/sections`, `src/app/page.tsx` | 2.1, 2.4 | captures 390 et 1440 px, un seul bouton plein par écran, `tarifs_ouverts` envoyé |
| 2.6 ✓ | Relecture complète de l'accueil | relecteur, Sonnet, puis Opus pour l'œil | aucun | 2.2, 2.3, 2.5 | défauts bloquants corrigés |

2.1, 2.2 et 2.4 avancent ensemble.

**Point avec Bertrand : il valide l'accueil.**

## Phase 3 : pages et référencement

| Lot | Travail | Rôle et modèle | Dossiers | Après | Terminé quand |
|---|---|---|---|---|---|
| 3.0 ✓ | Design system, icônes Lucide, menu du haut. **Tout lot avec une interface suit `docs/DESIGN_SYSTEM.md`** et le complète s'il ajoute un élément | conversation principale, Opus | `docs/DESIGN_SYSTEM.md`, `src/components/navigation`, `src/components/ui` | 2.6 | aucun élément hors du système |
| 3.1 ✓ | `/sites-web` et `/outils-sur-mesure`, avec le panneau des tarifs | redacteur puis integrateur, Sonnet | `src/app/sites-web`, `src/app/outils-sur-mesure`, `src/content/tarifs` | 2.6 | chaque page répond à un seul besoin et mène au contact |
| 3.2 ✓ | Réalisations, liste et fiches : douze projets, galeries et trois vidéos. Le lien Coupe du Monde reste retiré tant que ses scores ne sont pas contrôlés | integrateur, Sonnet | `src/app/realisations` | 1.3, 2.6 | captures réelles, liens vérifiés, dont les scores du site Coupe du Monde |
| 3.3 ✓ | Devis en trois étapes | integrateur, Sonnet | `src/app/devis` | 2.1 | reprise après erreur sans perte, événements reçus |
| 3.4 | `/a-propos` ✓. Mentions légales et confidentialité complètes ; il manque les quatre variables `EDITEUR_…` dans Vercel ; d'ici là, la page dit que l'entreprise n'est pas encore immatriculée | contenu, Haiku, relu par Sonnet | `src/app/a-propos`, pages légales | infos de Bertrand | les quatre variables sont remplies |
| 3.5 | Recherche de mots-clés. Règles et hypothèses déjà dans `SEO.md` ; reste à mesurer les volumes | redacteur, Sonnet | `docs/SEO.md` | | une requête principale par page |
| 3.6 ✓ | Titres, descriptions, plan du site, données structurées, images de partage | contenu, Haiku | `src/lib/seo.ts` | 3.1 à 3.5 | validés par un outil de test, uniques par page |
| 3.7 ✓ | `/identite-visuelle` : logo, charte, enseigne, imprimés. Réalisation Hangar 8, et choix « Un logo, une identité visuelle » dans le devis. Prix validés par Bertrand | conversation principale | `src/app/(site)/identite-visuelle`, `src/content/offres`, `src/content/realisations` | 3.1, 3.2 | aucun prix affiché sans accord, images validées par Bertrand |
| 3.8 ✓ | `/aide-ia` (IA, automatisation, réseaux, Google), un choix de plus dans le devis. Photos, vidéos et publications proposées en complément d'un site | conversation principale | `src/app/(site)/aide-ia`, `src/content/offres` | 3.7 | aucun prix ni financement annoncé |
| 3.9 (retiré) | Page de La Rochelle, retirée le 25 décembre 2026 à la demande de Bertrand. L'information est dans « Qui je suis », sur l'accueil et sur les offres | conversation principale | `src/content/site.ts` | 3.7 | publié avec l'accord de Bertrand |
| 3.10 ✓ | Le portrait, touché, s'agrandit ; les lunettes, où passe un reflet, le font muer en vraie photo : « Après le rêve, la réalité. » | conversation principale | `src/components/ui/portrait*`, `src/app/reveil.css` | 3.4 | la mue se joue aussi en effets allégés ; sans carte graphique, un fondu ; en mouvement réduit, un simple échange ; clavier |

3.1, 3.2 et 3.3 avancent ensemble.

## Phase 4 : gestion du contenu

| Lot | Travail | Rôle et modèle | Après | Terminé quand |
|---|---|---|---|---|
| 4.1 ✓ | Installer Payload sur une branche, choisir entre la version 3 et la 4 | integrateur, Sonnet | 2.6 | une réalisation se modifie depuis un téléphone ; poids, vitesse et sécurité notés |
| 4.2 ✓ | Maquettes de l'administration : connexion, tableau de bord, liste, édition | conversation principale, Opus | 4.1 ✓ | choisies par Claude à la demande de Bertrand, qui fait son retour après ; captures à 390 et 1440 px |
| 4.3 ✓ | Brancher le contenu sur Payload, accès protégé | integrateur, Sonnet, revue sécurité sur Opus | 4.1 ✓ | aucune page modifiée, seulement `src/content` ; un visiteur n'accède à rien |
| 4.4 ✓ | Habiller l'administration selon la maquette et le design system | integrateur, Sonnet | 4.2, 4.3 | chaque écran courant est utilisable au pouce, et une mise à jour de Payload passe sans retouche |
| 4.5 ✓ | Création du compte, connexion, double authentification | conversation principale, Opus | 4.4 ✓ | l'œil montre chaque mot de passe ; aucune session sans le code ; captures à 390 et 1440 px |
| 4.6 ✓ | Rappel pour effacer les demandes de contact au bout d'un an | conversation principale, Opus | 4.4 ✓ | l'encart apparaît un mois avant ; rien ne s'efface sans un geste. À ajouter au branchement des e-mails : le même rappel par e-mail |

Le lancement ne dépend pas de cette phase.

## Phase 5 : lancement

Seulement si Bertrand est convaincu par le résultat. D'ici là, le site reste une version de test sur Vercel, en `noindex`.

| Lot | Travail | Rôle et modèle | Après | Terminé quand |
|---|---|---|---|---|
| 5.1 | Contrôle final : performance, accessibilité, sécurité, vrais téléphones. **Premier passage fait** le 24 décembre 2026 : toutes les pages, liens internes, accessibilité, petits écrans, décor fixe sans carte graphique. Reste : le même contrôle à l'adresse définitive, et de vrais téléphones | controle, Haiku, corrections sur Sonnet | phase 3 | budgets et parcours au vert |
| 5.2 | Domaine, offre d'hébergement, Search Console, fiche Google, redirections depuis novembre | Bertrand et integrateur | 5.1 | site indexable à son adresse définitive |
| 5.3 | Première lecture des chiffres | redacteur, Sonnet | quatre semaines | trois actions tirées de l'entonnoir |

## Phase 6 : blog

Demandée par Bertrand. Cadre, structure d'un article et modèle de prompt : [BLOG.md](BLOG.md). Elle peut se construire avant le lancement ; le lien vers le blog apparaît dès le premier article publié.

| Lot | Travail | Rôle et modèle | Dossiers | Après | Terminé quand |
|---|---|---|---|---|---|
| 6.1 ✓ | Collection `articles` dans Payload : champs, brouillons, droits, stockage durable des images | integrateur, Sonnet | collections Payload | 4.3 ✓ | un brouillon s'écrit et se publie depuis un téléphone ; un visiteur ne voit aucun brouillon ; sans « relu », pas de publication |
| 6.2 ✓ | Pages `/blog` et `/blog/[slug]`, catégories, flux RSS, plan du site, données structurées, images de partage, contact en fin d'article | integrateur, Sonnet | `src/app/blog`, `src/lib/seo` | 6.1, 3.6 | un article publié apparaît sans redéploiement ; données structurées validées ; captures à 390 et 1440 px |
| 6.3 (à relire) | Reprise des 13 articles du site de novembre, en brouillon, et trois premiers articles sourcés | redacteur, Sonnet, relu par Bertrand | contenu dans Payload | 6.1 | chaque fait a sa source, Bertrand a relu les trois |
| 6.4 (à essayer) | Écrire un brouillon avec l'IA : idées de sujets, recherche sur Internet, rédaction. Clé Groq collée dans l'administration | conversation principale, Opus | administration, `src/lib/redaction` | 6.2 | Bertrand a créé un premier article avec sa clé ; accès réservé, clé chiffrée, toujours un brouillon, faits non vérifiés signalés |
| 6.5 | Veille (tech, IA, sciences, sciences humaines, psychologie) : flux choisis, liste « À trier », publication en lien commenté | integrateur, Sonnet | administration, `src/lib/veille` | 6.2 | un lien se publie en moins d'une minute ; rien ne sort sans Bertrand |
| 6.6 (à essayer) | Import d'un article déjà écrit : un texte collé ou un fichier (JSON ou autre) devient un brouillon à la mise en page du blog, titres, sources et encadrés compris | integrateur, Sonnet | administration, `src/cms` | 6.2 | un texte importé ressemble aux autres articles sans retouche ; toujours un brouillon |

6.2 et 6.3 avancent ensemble. 6.5 vient plus tard, à la demande de Bertrand.

## Phase 7 : gestion des clients

Demande de Bertrand du 24 décembre 2026 : tout gérer depuis ce site. Point de départ : le CRM, les devis et l'espace client du site de novembre (dépôt `portfolio-novembre-2026`, branche `main`), repris et améliorés. Ordre validé par lui.

| Lot | Contenu | Agent | Dépend de | Terminé quand |
|---|---|---|---|---|
| 7.1 ✓ | Espace « Clients » : fiches, étapes, historique, relances, fiche créée depuis une demande, annuaire des entreprises, import et export | conversation principale, Opus | 4.6 ✓ | une demande se suit du premier appel au contrat, au pouce ; un visiteur n'accède à rien |
| 7.2 ✓ | Devis préparés en cochant des cases, puis transformés en facture | conversation principale, Opus | 7.1 | règles françaises de facturation vérifiées à la source ; un document émis ne change plus. Pour finaliser un document : [À FOURNIR : SIRET et adresse] |
| 7.5 ✓ | Formulaire de devis plus détaillé ; ses réponses cochent d'avance le devis de Bertrand | conversation principale, Opus | 7.2 | tout ce qui est ajouté est facultatif ; le visiteur ne voit aucun devis ni prix |
| 7.3 ✓ | Espace client sur invitation : messages, fichiers privés, devis signé en ligne, RIB à copier. Les alertes par e-mail viendront avec la phase 5 | conversation principale, Opus | 7.2 | un client ne voit que ce qui le concerne |
| 7.6 ✓ | Avis de clients et logos des entreprises : demandés depuis l'espace client avec leur accord, ajoutés depuis l'administration. Rien ne s'affiche sur le site tant qu'il n'y en a pas | conversation principale, Opus | 7.3 ✓ | règles françaises sur les avis choisis vérifiées à la source ; aucun avis ni logo sans accord écrit |
| 7.7 (à installer) | Sauvegarde : un dossier par client dans le Drive (devis et factures en PDF, échanges, fichiers) | conversation principale, Opus | 7.3 ✓ | copie retrouvée dans le Drive de Bertrand après la première exécution |
| 7.8 ✓ | Rester connecté à l'administration : appareils de confiance, liste et retrait | conversation principale, Opus | 7.1 ✓ | case cochée : 90 jours, renouvelés à chaque visite ; sinon 12 heures ; un appareil retiré est déconnecté tout de suite |
| 7.9 ✓ | Page « Versions » : numéro de version, nouveautés, erreurs du site | conversation principale, Opus | 7.8 ✓ | une vraie panne provoquée en local apparaît dans la page, sans aucune donnée personnelle |
| 7.4 ✓ | Tableau des visites dans l'administration : combien, quand, quelles pages, d'où, quelles actions. Sans cookie ni bannière, avec la ville | conversation principale, Opus | 2.3 | les vraies visites s'affichent une fois la clé PostHog de Bertrand collée |

## Phase 8 : améliorations du 26 décembre 2026

Feuille de route de Bertrand, plan validé par lui.

| Lot | Travail | Terminé quand |
|---|---|---|
| 8.1 ✓ | Dix métiers sur l'accueil, page des outils sur mesure, réalisations par groupes, orange du logo | Bertrand a vu l'aperçu et donné son accord |
| 8.2 ✓ | Quatre sites de démonstration légers (paysagiste, restaurant, plombier, location de bateaux), ouverts depuis les métiers de l'accueil | chaque site tient en un dossier, sans bibliothèque, et reste fluide au téléphone |
| 8.3 | Site Hangar 8 dans les réalisations | statut confirmé par Bertrand, aucune donnée personnelle |
| 8.4 (page faite, reste Figma) | Charte graphique sur une page du site (`/charte`, `public/charte`), puis dans Figma | couleurs, logos et règles à jour avec le code |
| 8.5 (à essayer) | Relier l'administration au Claude de Bertrand : réalisations, blog, journal en photos, textes et tarifs, en brouillon | Bertrand a publié une journée du journal depuis son téléphone |
| 8.6 ✓ | Un site d'exemple pour chaque métier de l'accueil, ouvert en touchant le site miniature | les onze métiers ouvrent une page simple, fluide au téléphone, et Bertrand a donné son accord |
| 8.7 ✓ | Essai de site : `/essayer`, ouvert depuis « Et le vôtre ? » sur l'accueil et la page des sites web | Bertrand l’a essayé et a donné son accord |
| 8.8 (à essayer) | Le site s'installe comme une appli et s'ouvre en plein écran (`src/app/manifest.ts`) | installé sur le téléphone de Bertrand, il s'ouvre sans barre d'adresse |

## Phase 9 : contrôles du 31 décembre 2026

Demandés par Bertrand une fois le site complet. Les trois avancent ensemble, un fil et une PR chacun. À refaire à l'adresse définitive, avec le lot 5.1.

| Lot | Travail | Rôle et modèle | Terminé quand |
|---|---|---|---|
| 9.1 ✓ | Sécurité : connexions, droits, espace client, devis, formulaires, essai de site, accès de Claude, fichiers, clés, dépendances | conversation principale, Opus ; relecture sur Sonnet | chaque accès essayé sans connexion ; défauts clairs corrigés et testés. En branchant les e-mails (phase 5) : limiter aussi leur nombre quand la base ne répond pas |
| 9.2 | Référencement et vitesse : titres, plan du site, données structurées, liens, poids des pages | conversation principale, corrections sur Sonnet ou Haiku | défauts clairs corrigés ; ce qui attend le domaine est listé |
| 9.3 | Accessibilité : clavier, contrastes, lecteur d'écran, mouvement réduit, zoom | conversation principale, corrections sur Sonnet | parcours de contact, devis et espace client utilisables au clavier et au lecteur d'écran |

## Phase 10 : besoins des clients

Demande de Bertrand du 2 janvier 2027 : treize questions, remplies avec lui ou seul par un lien, qui donnent un ou deux projets. Une validation de Bertrand entre chaque lot. Les versions d'essai partagent la vraie base : prévoir une copie avant le lot 10.2.

| Lot | Travail | Dossiers | Terminé quand |
|---|---|---|---|
| 10.1 ✓ | Moteur : catalogue, règles, tests. Aucun écran, aucune table | `src/lib/besoins`, `src/content/besoins` | les dix cas de Bertrand et celui des plombiers passent |
| 10.2 ✓ | Entretien dans l'administration, enregistrement, catalogue modifiable | les mêmes, `src/components/admin/besoins`, `src/cms` | un entretien se remplit au téléphone et se retrouve sur la fiche |
| 10.3 ✓ | Lien personnel sous `/espace/besoins`, tuto, reprise, résumé, confidentialité | `src/app/(site)/espace/besoins` | un client termine seul ; aucun prix n'arrive dans son navigateur |
| 10.4 ✓ | Exports (« Copier pour Claude », PDF, CSV, JSON), besoin expliqué librement, outil sans site, comparatif de fournisseurs, pack tranquillité, accessibilité, sécurité | les mêmes, `src/app/(payload)/exporter-besoins`, `besoin-pdf` | parcours Playwright à 390 et 1440 px |

## Ensuite

Démonstrations des outils à essayer sans compte. À classer selon les demandes réelles.

### Le caméléon caché ✓

Demande de Bertrand du 24 décembre 2026. À trois endroits (accueil, « Qui je suis », « Mes réalisations »), quelques étoiles forment un caméléon et son œil s'entrouvre de temps en temps. À la souris ou au toucher, il apparaît : l'œil, une patte, puis l'animal entier. Il repart au bout de sept secondes. Décoratif : ignoré par les lecteurs d'écran, immobile si les animations sont réduites, jamais devant un bouton. Composant `Cachette`, dans `src/components/ui`.

### Gardés pour un autre endroit

La peau de caméléon a trouvé sa place : le mode caméléon. Reste l'ouverture en rouleau d'imprimerie, essayée sur maquette et aimée de Bertrand, mais pas pour l'arrivée. Son code est dans l'historique, au commit `c18ccfa`, dossier `src/prototypes`.

### Retirés de la roadmap

Le 24 décembre 2026, à la demande de Bertrand : les campagnes d'e-mails et l'assistant IA pour les visiteurs.

## Ce que Bertrand doit fournir

| Élément | Pour |
|---|---|
| Numéro WhatsApp, à saisir lui-même dans les réglages Vercel | 2.1 |
| Clé Resend et adresse qui reçoit les demandes | phase 5 |
| Deux ou trois avis de clients | 2.4 |
| Statut, SIRET, adresse complète, téléphone et e-mail publics (variables `EDITEUR_…` dans Vercel) | 3.4 |
| Accord pour lancer, puis nom de domaine et offre d'hébergement | 5.2 |
| Choix de la maquette d'administration | 4.4 ✓ |
| Relecture des trois premiers articles, avec son avis ou son vécu | 6.3 |
| Clé Groq, à coller lui-même dans l'administration, « Blog » | 6.4 |
