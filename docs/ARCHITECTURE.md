# Architecture

## Technologies

Versions publiées sur npm le 23 décembre 2026. Le lot 1.1 a installé et figé Next.js, React, TypeScript, Tailwind et les outils de test. Chaque lot ajoute les siennes quand il s'en sert.

| Besoin | Choix | Version |
|---|---|---|
| Site | Next.js (App Router) + React | 16.5 / 19.3 |
| Langage | TypeScript strict | 6.0 (les règles ESLint de Next.js refusent la 7) |
| Styles | Tailwind CSS | 4.3 |
| 3D | WebGL 2 et shaders écrits pour le site, sans bibliothèque | |
| Animation | CSS, dont les animations liées au défilement. gsap + @gsap/react (3.15 / 2.1) seulement si le CSS ne suffit pas | |
| Icônes | lucide-react, seulement par `src/components/ui/icone.tsx` | 1.96 |
| Carré à scanner (QR) | uqr, seulement par `src/cms/double-authentification.ts` | 0.1.3 |
| PDF des devis et factures | pdfkit, seulement par `src/lib/documents/pdf.ts`, sur le serveur | 0.21 |
| Validation | zod, version `zod/mini`, chargée à l'ouverture du formulaire | 4.6 |
| E-mail | Resend, par son API | sans bibliothèque |
| Base de données | Neon Postgres 18, projet neuf à Francfort, avec `pg` | 8.23 |
| CMS | Payload, avec `@payloadcms/{next,ui,db-postgres,storage-s3,richtext-lexical,translations}` à la même version, `graphql` (exigé, interface GraphQL coupée) et `sharp` | 3.97 |
| Fichiers des clients | `@aws-sdk/{client-s3,s3-request-presigner}`, seulement par `src/lib/espace/depot.ts`, sur le serveur | 3.1197 |
| Images envoyées | Neon Object Storage, compartiment `images`, lecture publique | |
| IA du propriétaire | `@modelcontextprotocol/sdk`, seulement par `src/app/(payload)/ia` et `src/lib/ia`, sur le serveur | 1.32 |
| Mesure | posthog-js, version réduite, chargée après la page | 1.467 |
| Contrôle du code | ESLint + eslint-config-next | 9.39 / 16.5 |
| Tests | Vitest + Playwright | 5.1 / 1.66 |
| Hébergement | Vercel | voir `DECISIONS.md` |

three et React Three Fiber ont été retirés le 24 décembre 2026 : la scène tient dans un shader. GSAP suffit : pas de seconde bibliothèque d'animation.

## Dossiers

```
src/app/            pages, métadonnées, actions serveur
src/content/        textes et données typés, seul point d'accès au contenu
src/components/ui/  boutons, champs, éléments communs
src/app/design-system.css   styles réutilisables, décrits dans DESIGN_SYSTEM.md
src/components/navigation/ en-tête et menu du téléphone
src/components/sections/  sections de page
src/components/contact/   être rappelé, WhatsApp
src/components/devis/     demande de devis en quatre étapes au plus
src/scene/          tout le code 3D, chargé en différé
src/components/page/      gabarit de page, pied de page, pages légales, données structurées
src/components/realisations/ écrans, galerie, vidéo de démonstration
src/cms/            configuration Payload : collections, droits, migrations, import
src/components/admin/ écrans et menu de l'administration
src/app/(site)/     pages publiques
src/app/(payload)/  administration et son habillage (`admin.css`)
src/lib/            mesure, SEO, envoi des demandes
public/media/       images et vidéos optimisées
tests/              parcours Playwright
```

Les pages lisent le contenu par les fonctions `lire…()` de `src/content/`.

## Administration

- **Adresse** : `/admin`. Le premier compte se crée à la première visite, par la première personne qui arrive : le faire avant toute mise en production.
- **Modifiable** : réalisations, articles du blog, textes de l'accueil, page « Qui je suis », tarifs, images. Les demandes de rappel et de devis se lisent et se traitent dans l'écran « Demandes ».
- **Resté dans le code** : pages d'offres, pages légales, vidéos, libellés des boutons.
- **Affichage** : les pages publiques restent statiques. Enregistrer dans l'administration vide leur cache (`src/cms/actualiser.ts`). Sans base, elles montrent les textes du dépôt.
- **Base** : le même projet Neon, schéma `cms`. Les demandes restent dans `public.rappels` et `public.devis`, que Payload ne gère pas.
- **Aperçus et production partagent la base** : une modification faite sur un aperçu compte pour de vrai.

Changer la structure :

1. Modifier la collection, puis `pnpm payload generate:types` et `pnpm payload migrate:create <nom>`.
2. En local, `pnpm cms:installer` applique les migrations et importe les fiches manquantes.
3. Pour la vraie base, poser `CMS_MIGRATION=oui` dans Vercel pour la seule branche concernée, déployer, puis la remettre à `non`. Seules les tables changent : les fiches du dépôt ne sont plus importées, car la vraie base a déjà les siennes et une fiche supprimée reviendrait.
4. Pour chaque nouvelle table à sauvegarder : `GRANT SELECT ON cms.<table> TO sauvegarde;`. Sans cela, la sauvegarde s'arrête et prévient Bertrand par e-mail.

**Accès.** Écrans maison : `src/components/admin/acces.tsx` et `securite.tsx`, textes dans `src/content/admin/acces.ts`. La double authentification (`src/cms/double-authentification.ts`) est contrôlée dans la connexion de Payload : aucune session sans le code, quel que soit le chemin.

- Codes à six chiffres (TOTP, RFC 6238), chacun utilisable une fois ; huit codes de secours, gardés sous forme d'empreintes. La clé est chiffrée avec `PAYLOAD_SECRET` : **changer cette variable rend les codes inutilisables**.
- Cinq essais, puis 15 minutes de blocage, mot de passe et code confondus.
- **Appareils de confiance** (`src/cms/appareils.ts`) : case « Rester connecté sur cet appareil ». Cochée, la connexion dure 90 jours, repoussés à chaque visite ; sinon 12 heures. La durée est dans le jeton signé, donc tenue par le serveur. Liste et retrait dans `/admin/securite` ; retirer un appareil efface sa session, donc le déconnecte tout de suite. Changer le mot de passe déconnecte tous les autres. Table `espace.appareils`, hors sauvegarde.
- Une connexion ne vaut que pour une adresse : chaque lien d'aperçu Vercel redemande le mot de passe. Pour tous les jours, l'adresse du site en ligne, suivie de `/admin`.
- Téléphone et codes de secours perdus : dans la base, `update cms.comptes set double_active = false, double_secret = null, double_codes = null where email = '…';`
- Pas de code par e-mail tant que Resend n'est pas branché. Clés d'accès (empreinte, visage) : à revoir avec le nom de domaine définitif, car elles y sont liées.

## Espace « Clients »
Écrans maison dans `/admin/clients`, même connexion que le reste. Payload garde les données (`clients`, `echanges`, écrans d'origine cachés) ; règles dans `src/lib/clients`, écrans dans `src/components/admin/clients`, textes dans `src/content/admin/clients.ts`.

- **Une personne, une fiche** : reconnue par son SIRET, son téléphone ou son e-mail. Une demande du site rejoint sa fiche et ne peut pas en créer deux (`echanges.demande` est unique).
- **Prospect ou client** : pas de case à part, l'étape « Gagné » fait le client.
- **Effacement** : un prospect sans échange depuis onze mois apparaît dans « À effacer ». Ni un client, ni une fiche « Ne plus contacter », qui sert à ne pas rappeler la personne par erreur.
- **Annuaire** : API Recherche d'entreprises, gratuite et sans clé, appelée par le serveur. Les codes d'activité changent dans la nuit du 5 au 6 janvier 2027 : `src/lib/clients/annuaire.ts` porte les anciens et les nouveaux. Retirer les anciens une fois la bascule constatée. Une entreprise qui a déclaré refuser la prospection (`opposition_diffusion_commerciale`) s'affiche, mais ne peut pas être ajoutée.
- **Export** : `/exporter-clients`, un CSV que l'import sait relire.

## Votre IA

Bertrand relie son Claude au site depuis `/admin/securite`. Claude appelle `/ia` (protocole MCP, sans état) avec une clé.

- **Droits** : la liste des outils de `src/lib/ia/outils.ts`, rien d'autre. Un fichier par sujet : `articles.ts`, `textes.ts`, `photos.ts`, et les réalisations dans `outils.ts`. Lire et préparer les réalisations, le blog, le journal, les textes de l'accueil, « Qui je suis » et les tarifs ; recevoir et décrire des photos. Ni publier, ni supprimer, ni toucher à la mention de TVA, ni lire les clients, les demandes, les documents ou les comptes.
- **Hors de portée** : ce qui n'est pas dans l'administration, donc le design, le code et les textes des pages d'offres (`src/content`).
- **À relire** : ce que l'IA a préparé est listé sur l'accueil de l'administration jusqu'à sa publication (`src/lib/ia/attente.ts`).
- **Toujours en brouillon** : ce qui est en ligne garde sa version tant que Bertrand n'a pas publié la nouvelle. Les textes et les tarifs ont pour cela un brouillon depuis le 26 décembre 2026.
- **Clé** : une seule à la fois, montrée une fois, gardée sous forme d'empreinte dans `cms.payload_kv`. Elle n'ouvre ni `/admin` ni `/api`.
- **Photos** : Claude ne transmet pas une photo jointe à une conversation vers un connecteur ajouté à la main. Il donne donc un lien `/espace/photo/…`, valable quinze minutes, pour dix photos au plus. Le téléphone réduit les photos et en retire le lieu. Sans description, elle n'entre dans aucun brouillon.
- **Aperçus Vercel** : protégés par la connexion Vercel, Claude ne peut pas les joindre. L'essai avec le vrai Claude se fait sur le site en ligne.

## Devis et factures

Écrans dans `/admin/documents`, règles et sources dans [`FACTURATION.md`](FACTURATION.md). Code : `src/lib/documents` (`regles.ts` calcule, `documents.ts` écrit, `pdf.ts` dessine), écrans dans `src/components/admin/documents`, textes et prix de départ dans `src/content/admin/documents.ts`.

- **Un document finalisé ne change plus** : la base le refuse elle-même (déclencheur `cms.garder_documents`). Son contenu, l'émetteur, le client et les mentions y sont recopiés. Le PDF est redessiné à chaque ouverture à partir de cette copie.
- **Numéros sans trou** : `cms.compteurs` avance dans la même transaction que l'émission.
- **Écriture** : l'API de Payload est fermée pour ces documents ; tout passe par `documents.ts`.

## Espace client

Côté client dans `/espace`, côté Bertrand dans `/admin/clients/[id]/espace`. Code : `src/lib/espace` ; les composants de `src/components/espace` servent aux deux ; textes dans `src/content/espace.ts`.

- **Deux connexions séparées** : un client n'est pas un compte Payload. Son cookie ne vaut que sous `/espace`, et l'API de Payload lui est fermée.
- **Entrée** : un lien à usage unique, valable sept jours, affiché une fois à Bertrand. La base ne garde que des empreintes : lien, session (30 jours) et mot de passe (scrypt). Mot de passe oublié : un nouveau lien. Cinq essais par compte et vingt par connexion internet, par quart d'heure.
- **Cloisonnement** : le numéro du client vient toujours de sa session (`exigerClient`), jamais de l'adresse ni du formulaire. Chaque requête le porte. `tests/espace.spec.ts` le vérifie : à compléter avec toute nouvelle donnée.
- **Données** : messages, fichiers et signatures dans le schéma `cms`, donc dans la sauvegarde du Drive. Accès et sessions dans le schéma `espace`, volontairement hors sauvegarde : après une restauration, il faut réinviter.
- **Fichiers** : compartiment Neon privé `clients`. Le navigateur envoie et reçoit sans passer par le site, avec des adresses signées de cinq minutes. La sauvegarde du Drive en garde une copie. En local et dans la CI : `medias/clients`. `src/cms/verifier-depot.ts` essaie le tout pendant l'installation.
- **Mesure** : PostHog ignore `/espace` et `/admin`.
- **Informations et prix** : réglage « Devis et factures » (`facturation`), dans la base, jamais dans le dépôt.

## Besoins des clients

Le moteur est dans `src/lib/besoins/moteur.ts` : une fonction pure, `recommander(réponses, catalogue)`, sans IA, sans date et sans base. Questions, textes et catalogue de départ dans `src/content/besoins`.

- **Plusieurs réponses** partout, sauf une quantité et un budget. « Non » avec une autre réponse : la réponse positive compte, et c'est à clarifier.
- **Écrans** : `src/components/admin/besoins` pour Bertrand ; `src/components/besoins/questionnaire.tsx` est le questionnaire seul, le même chez le client. Chaque changement de question enregistre tout, et le serveur revérifie chaque réponse (`schema.ts`).
- **Le client seul** : `/espace/besoins/[jeton]`. Même jeton que les invitations (256 bits, empreinte seule dans `espace.besoins_liens`, hors sauvegarde), trente jours, un seul lien vivant par questionnaire (`src/lib/besoins/liens.ts`). `ouvrirLien` ne lit que les réponses : le projet, les prix et les notes ne quittent pas le serveur, et `tests/besoins.spec.ts` le vérifie sur tout ce que reçoit le navigateur. Une fois terminé, le lien ne montre plus que le résumé. Envois limités à 150 par questionnaire et 400 par connexion, par quart d'heure. Terminer met à jour le dernier échange de la fiche.
- **Données** : `cms.besoins` (réponses, résultat, proposition, notes) et `cms.besoins_prix` (une ligne), écrites par `src/lib/besoins/besoins.ts`, hors de Payload. Numéro `B-2027-001` tiré de `cms.compteurs`.
- **Un résultat est une copie** : il garde ses prix et la version des règles. Changer les prix ne le touche pas. Changer une réponse l'efface. Une proposition validée bloque les deux, jusqu'à ce qu'on la rouvre.
- **Étapes** : un espace client vient toujours après un site public ; l'outil sur mesure vient en dernier. Chaque étape a son prix.
- **Sans le questionnaire** : `reponses.libre` garde le besoin écrit avec ses mots. Seul, il donne « à étudier » ; avec des réponses, il s'ajoute à « à clarifier ». « Un outil ou une appli » coché seul retire les questions sur le site.
- **Exports** : `src/lib/besoins/export.ts` (texte pour une IA, JSON, CSV) retire le nom du client, son interlocuteur, les e-mails et les téléphones, même écrits dans une réponse ; les notes ne sortent jamais. `recap-pdf.ts` est le document du client : ses réponses, et la proposition seulement si elle est validée.
- **Comparatif** : fournisseurs, avantages et inconvénients dans `src/content/besoins/comparatif.ts`, sans prix. Les prix relevés par Bertrand, toujours avec leur date, sont dans `cms.besoins_prix`, sous `comparatif`.
- **Changer une règle** : augmenter `VERSION_REGLES`, gardé avec chaque résultat.
- **Prix** : en centimes ; `null` veut dire « à chiffrer » ou « à vérifier ». TTC et HT ne s'additionnent jamais.
- **Jamais de prix côté client** : le résultat ne part pas vers son navigateur, même caché.

## Avis et logos

Demandés dans `/admin/clients/[id]/espace`, écrits par le client dans `/espace`, montrés sur l'accueil et sur `/avis`. Code : `src/lib/avis` ; textes dans `src/content/avis.ts`. Table `cms.avis`, une ligne par client.

- **Personne n'écrit à la place du client** : aucune fonction ne crée ni ne corrige un avis côté administration, et l'API de Payload ignore la table. La phrase acceptée et la date sont gardées.
- **On ne publie que ce qu'on a lu** : la publication porte l'empreinte du texte affiché. Un avis modifié repasse par la relecture.
- **Avis négatifs** : `/avis` les montre tous. L'accueil en montre trois au plus, choisis par Bertrand, et dit combien il y en a. Refuser demande une raison parmi trois, que le client voit. Il n'y a volontairement pas de bouton « négatif ».
- **Logo** : copié d'un fichier privé du client vers les images publiques, seulement avec son accord. S'il le retire, l'image est effacée.
- **Règles suivies** : dates de l'avis et du travail, contrôle, classement, contrepartie, durée et motifs de refus affichés ([articles D.111-16 à D.111-19](https://www.inc-conso.fr/content/avis-en-ligne-ce-qui-change-au-1er-janvier-2018), [fiche DGCCRF](https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques-et-les-faq/avis-en-ligne-attention-aux-faux-commentaires)). Aucune donnée structurée d'avis pour Google : un site ne peut pas se noter lui-même.

## Versions et erreurs

`/admin/versions` montre le numéro de version, les erreurs du site et les nouveautés.

- **Versions** : `src/content/admin/versions.ts` est la seule source. Chaque PR visible y ajoute ses lignes ; la date est celle de la mise en ligne. 1.6 devient 1.7 pour une nouveauté, 1.6.1 pour une correction.
- **Erreurs** : table `technique.erreurs`, une ligne par sorte d'erreur avec un compteur, effacée 90 jours après la dernière fois. Elle est hors de Payload et de la sauvegarde.
- **Ce qui est noté** : le nom et le code de l'erreur, le modèle de l'adresse (`/blog/[slug]`) et les endroits du code. **Jamais le message**, qui peut citer un numéro, un nom ou une requête (`src/lib/erreurs/trier.ts`).
- **D'où** : `src/instrumentation.ts` (pages, boutons, adresses), `afterError` de Payload (réponses 500), et les échecs déjà rattrapés, avec `noterErreur`.
- **Limites** : rien depuis les aperçus, ni depuis le navigateur du visiteur. Si la base entière est en panne, l'erreur reste seulement dans les journaux de Vercel.

## Sauvegarde

`scripts/sauvegarde.gs` tourne chaque lundi dans le Google Apps Script de Bertrand. Il copie les données (douze semaines gardées) et les nouvelles images dans son Drive, dossier « Sauvegardes du site ». Chaque client a son dossier dans « Clients » : `Échanges.txt`, devis et factures en PDF, fichiers reçus et envoyés. Un client ou un fichier effacé du site y reste douze semaines, puis va à la corbeille. Il lit la base avec le compte `sauvegarde` : lecture seule, sans les comptes de l'administration. Les fichiers se lisent avec une clé de stockage en lecture seule. L'adresse de la base et cette clé ne sont que dans sa copie privée du script, jamais dans ce dépôt.

Les PDF sont dessinés par le site juste après chaque finalisation ou signature, et gardés dans `cms.pdfs` (`src/lib/documents/copies.ts`) : le script ne dépend donc pas du site. Toute nouvelle table des schémas `cms` ou `public` demande un `GRANT SELECT … TO sauvegarde` dans sa migration, sinon le script s'arrête et prévient Bertrand.

## 3D

- Un seul `<canvas>`, monté une fois, derrière le contenu, `aria-hidden`.
- Import dynamique sans rendu serveur, après l'affichage du titre.
- Trois niveaux : **complet**, **allégé** (résolution et effets réduits), **image fixe** (mouvement réduit, économie de données, WebGL absent ou images par seconde trop basses).
- Rendu arrêté hors écran et onglet caché.
- Une image fixe de la même scène occupe la place dès le HTML : ni trou, ni décalage.


Le détail est dans le skill `scene-3d`.

## Budgets

Ce sont des objectifs, mesurés sur l'aperçu Vercel en profil mobile, médiane de trois passages.

| Mesure | Limite |
|---|---|
| LCP | 2,5 s |
| INP | 200 ms (en laboratoire : temps de blocage sous 200 ms) |
| CLS | 0,1 |
| JavaScript initial, compressé | 170 Ko |
| Paquet 3D, compressé, en différé | 280 Ko |
| Médias du premier écran, mobile | 500 Ko |
| Fluidité sur téléphone milieu de gamme | 50 images/s, jamais sous 30 |

Sans carte graphique (vieil ordinateur, outil de mesure de Google), le décor ne s'anime pas : `carteGraphique()` dans `src/scene/niveau.ts`. Pour l'essayer quand même : `?niveau=allege`.

Un dépassement bloque la PR, sauf décision notée dans `DECISIONS.md`.

## Demandes de contact

1. Validation dans le navigateur et sur le serveur avec le même schéma zod.
2. Protection contre les robots : champ piège, délai minimal, limite par adresse IP, puis Turnstile si nécessaire.
3. **Enregistrement d'abord, e-mail ensuite** : si Resend tombe, la demande n'est pas perdue. Base : le projet Neon neuf, partagé plus tard avec Payload.
4. Seules les données utiles au rappel sont gardées. Durée de conservation : un an après le dernier échange (confirmé par Bertrand le 24/12/2026), écrite dans `src/content/legal`. Rien ne s'efface tout seul : c'est à faire dans `/admin`.
5. Aucun numéro, nom, e-mail ou message dans PostHog, les journaux ou les URL.

**Effacement au bout d'un an.** L'administration le rappelle, elle n'efface jamais seule. Un mois avant la date promise, un encart sur l'accueil mène à « À effacer ». Le délai part de l'envoi, ou du dernier « C'est fait » ; « Garder un an de plus » le fait repartir. Une demande effacée reste encore jusqu'à quatre mois dans les sauvegardes du Drive : douze semaines, puis 30 jours de corbeille. La page Confidentialité le dit : la corriger si `SEMAINES_GARDEES` change.

## Régions

La base et les fonctions Vercel sont à Francfort (`fra1` côté Vercel). Régler la région dès la création du projet Vercel : le site de novembre exécutait ses fonctions aux États-Unis, loin de sa base.

## Sécurité

- Secrets uniquement dans les variables Vercel ; `.env.example` liste les noms sans valeur.
- En-têtes : CSP, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options`.
- Chaque action serveur valide ses entrées et vérifie ses droits elle-même.
- Analyse de secrets et des dépendances dans la CI.
- `src/proxy.ts` relaie la mesure vers PostHog et retire les cookies du site en chemin.
- Les limites d'envoi et de connexion comptent par connexion internet : adresse IPv4, ou réseau /64 en IPv6 (`src/lib/reseau.ts`).
- Le dernier compte de l'administration ne se supprime pas : sans compte, `/admin` propose d'en créer un.
- La liste des images (`/api/images`) demande une connexion. Un fichier, lui, reste public pour qui a son adresse.

Si le site quitte Vercel, deux protections sont à reprendre sur le serveur : l'en-tête `Strict-Transport-Security`, et `x-forwarded-for` réécrit par le serveur web, sans quoi un visiteur choisit l'adresse que comptent les limites. Le cookie de connexion devra aussi garder `secure` : il dépend aujourd'hui de la variable `VERCEL`.

## Qualité

La CI lance : lint, types, tests, build, puis les parcours Playwright à 390 et 1440 px. Parcours obligatoires : être rappelé, WhatsApp, devis, navigation au clavier, mouvement réduit, WebGL désactivé.
