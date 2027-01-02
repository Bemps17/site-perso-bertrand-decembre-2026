# Administration réutilisable

Ce que contient l'administration de ce site, et comment la reprendre pour livrer le suivant plus vite. État au 31 décembre 2026, version 1.6.1.

- **Code** : dépôt public [Bemps17/site-perso-bertrand-decembre-2026](https://github.com/Bemps17/site-perso-bertrand-decembre-2026). Les chemins ci-dessous partent de sa racine.
- **Apparence** : `DESIGN_SYSTEM.md` et `design-system.css`, à garder à côté de ce fichier.
- **Fonctionnement détaillé** : `docs/ARCHITECTURE.md`.

Construite avec Next.js 16.5, Payload 3.97, Tailwind 4.3 et Postgres (Neon).

## Démarrer un nouveau site avec Claude

Joindre ce fichier et ceux du design system, puis copier ce message en cochant les modules voulus dans la grille :

> Reprends l'administration du dépôt Bemps17/site-perso-bertrand-decembre-2026 pour un nouveau site. Lis d'abord `docs/ADMINISTRATION.md`. Je veux le socle et ces modules : [À COMPLÉTER]. Le client s'appelle [À COMPLÉTER], son activité est [À COMPLÉTER]. Ne copie aucune donnée ni aucune clé. Crée une base et un stockage neufs. Adapte tout ce que liste la partie « À changer pour chaque client ».

## La grille

**Reprise** : « telle quelle » veut dire copier le code et changer les textes ; « à adapter » veut dire que le module contient des choix propres à ce site.

| ☐ | Module | Ce qu'il fait | Reprise | Il lui faut |
|---|---|---|---|---|
| ☐ | **Socle** | connexion, menu, accueil, habillage, écrans maison | telle quelle, sauf l'accueil | rien |
| ☐ | **Sécurité** | double authentification, codes de secours, appareils de confiance 90 jours, mot de passe | telle quelle | socle |
| ☐ | **Images** | médiathèque, envoi depuis le téléphone, description obligatoire | telle quelle | socle, stockage |
| ☐ | **Réalisations** | fiches de projets avec captures, brouillon, ordre à la main | à adapter | images |
| ☐ | **Textes, À propos, Tarifs** | modifier les pages du site | à adapter : suit les pages du site | socle |
| ☐ | **Blog et journal** | articles, liens commentés, journal en photos, relecture obligatoire | à adapter : catégories | images |
| ☐ | **Écrire avec l'IA** | article préparé avec Groq, ou texte collé puis mis en forme | à adapter : consignes de ton | blog, clé Groq |
| ☐ | **Relier son Claude** | Claude prépare des brouillons, sans pouvoir publier ni supprimer | à adapter : liste des outils | blog, réalisations, textes, tarifs, « Écrire avec l'IA » |
| ☐ | **Demandes** | rappels et devis reçus du site, à traiter, à effacer | à adapter : questions du formulaire | socle |
| ☐ | **Clients** | fiches, étapes, relances, historique, annuaire des entreprises, import et export | telle quelle | demandes |
| ☐ | **Devis et factures** | devis, facture, avoir, paiements, PDF, livre des recettes | à adapter : prestations, régime de TVA | clients |
| ☐ | **Besoins** | questionnaire rempli avec le client, projet conseillé par des règles, proposition à corriger, prix modifiables | à adapter : questions, solutions, prix | clients, devis |
| ☐ | **Espace client** | messages, fichiers privés, signature du devis, RIB à copier | telle quelle | clients, devis, stockage privé |
| ☐ | **Avis et logos** | avis écrits par le client, relus puis publiés | telle quelle | espace client |
| ☐ | **Visites** | combien, d'où, quelles pages | telle quelle | clé PostHog |
| ☐ | **Versions et erreurs** | numéro de version, nouveautés, erreurs sans donnée de client | telle quelle, journal à vider | socle |
| ☐ | **Sauvegarde** | copie chaque lundi dans un Google Drive, un dossier par client | à adapter : tables, dossier | compte Google du client |

**À savoir avant de choisir** : demandes, clients, devis, espace client et avis s'appellent les uns les autres dans le code. Prendre les cinq va vite. En prendre un seul demande de retirer les liens vers les autres, surtout dans `src/components/admin/clients` et `tableau-de-bord.tsx`.

### Trois assortiments

| Client | Modules |
|---|---|
| Site vitrine simple | socle, sécurité, images, textes, versions |
| Artisan ou commerçant qui montre son travail | le précédent, plus réalisations, demandes, visites |
| Indépendant qui gère tout depuis son site | tout |

## Où est chaque module

| Module | Écrans | Règles et données | Textes |
|---|---|---|---|
| Socle | `src/components/admin` : `cadre.tsx`, `menu.tsx`, `navigation.tsx`, `entrees.ts`, `icone.tsx`, `marque.tsx`, `tableau-de-bord.tsx` ; `src/app/(payload)` | `src/cms/payload.config.ts`, `acces.ts`, `session.ts`, `actualiser.ts`, `lire.ts` | dans les écrans |
| Sécurité | `acces.tsx`, `acces-formulaires.tsx`, `champs-acces.tsx`, `securite.tsx`, `appareils.tsx` | `src/cms/double-authentification.ts`, `codes.ts`, `appareils.ts`, `nom-appareil.ts`, `regles.ts`, `collections/comptes.ts` | `src/content/admin/acces.ts` |
| Images | écran de Payload, `cellules.tsx` | `src/cms/collections/images.ts`, `src/cms/stockage.ts` | dans la collection |
| Réalisations | écran de Payload, `cellules.tsx`, `titre-de-ligne.tsx` | `src/cms/collections/realisations.ts` | dans la collection |
| Textes, À propos, Tarifs | écrans de Payload | `src/cms/globals` : `textes.ts`, `a-propos.ts`, `tarifs.ts` | dans les réglages |
| Blog et journal | écran de Payload, `cellules.tsx` | `src/cms/collections/articles.ts` | dans la collection |
| Écrire avec l'IA | `src/components/admin/rediger` | `src/lib/redaction` | `src/content/admin/rediger.ts` |
| Relier son Claude | `ia.tsx`, `ia-actions.ts` | `src/lib/ia`, `src/app/(payload)/ia` | `src/content/ia.ts` |
| Demandes | `demandes.tsx`, `fiche-demande.tsx`, `actions.ts`, `appel.ts` | `src/lib/contact`, `db/*.sql` | `src/content/admin/demandes.ts` |
| Clients | `src/components/admin/clients` | `src/lib/clients`, `src/cms/collections/clients.ts`, `src/app/(payload)/exporter-clients` | `src/content/admin/clients.ts` |
| Devis et factures | `src/components/admin/documents` | `src/lib/documents`, `src/cms/collections/documents.ts`, `src/cms/globals/facturation.ts`, `src/app/(payload)/document-pdf`, `src/app/(payload)/exporter-recettes` | `src/content/admin/documents.ts` |
| Besoins | `src/components/admin/besoins`, `src/components/besoins` | `src/lib/besoins` | `src/content/besoins`, `src/content/admin/besoins.ts` |
| Espace client | `src/components/admin/clients/espace.tsx`, `invitation.tsx` ; `src/components/espace`, `src/app/(site)/espace` | `src/lib/espace` | `src/content/espace.ts` |
| Avis et logos | `src/components/admin/clients/avis.tsx`, `avis-formulaires.tsx` | `src/lib/avis` | `src/content/avis.ts` |
| Visites | `src/components/admin/visites` | `src/lib/visites` | `src/content/admin/visites.ts` |
| Versions et erreurs | `src/components/admin/versions` | `src/lib/erreurs`, `src/instrumentation.ts` | `src/content/admin/versions.ts` |
| Sauvegarde | aucun | `scripts/sauvegarde.gs` | dans le script |

## Composants à garder

| Composant | Sert à | Fichier |
|---|---|---|
| `Cadre` | tour commun d'un écran maison : connexion vérifiée, menu, fil d'Ariane | `src/components/admin/cadre.tsx` |
| `Menu` | colonne sur ordinateur, barre en bas et « Plus » sur téléphone, pastilles de nombre | `src/components/admin/menu.tsx` |
| `Icone` | toutes les icônes, appelées par leur sens (`clients`, `retard`…) | `src/components/admin/icone.tsx` |
| `Champ`, `ChampSecret` | champ avec aide et erreur dessous ; mot de passe avec œil | `src/components/admin/champs-acces.tsx` |
| `NouveauMotDePasse` | règles du mot de passe cochées en direct | `src/components/admin/champs-acces.tsx` |
| `ChampCode` | code à six chiffres | `src/components/admin/acces-formulaires.tsx` |
| `BoutonEnvoi` | bouton bloqué pendant l'envoi : pas de fiche en double | `src/components/admin/clients/bouton.tsx` |
| `Confirmer` | demande confirmation avant un geste sans retour | `src/components/admin/clients/fiche.tsx` |
| `Section` | bloc titré d'une fiche | `src/components/admin/clients/fiche.tsx` |
| `Copier` | copie un texte et le dit | `src/components/admin/securite.tsx` |
| `Etiquette`, `LigneDocument` | état d'un devis ou d'une facture, ligne de liste | `src/components/admin/documents/ligne.tsx` |
| `Envoyer` | partage le PDF depuis le téléphone | `src/components/admin/documents/envoyer.tsx` |

Les styles sont dans `src/app/(payload)/admin.css`. Les plus utiles : `.titre-ecran`, `.bloc`, `.rangee`, `.etiquette`, `.pastille`, `.lien-fort`, `.raccourci`, `.alerte`, `.bouton-court`, `.sommes`.

## Ajouter un écran

1. Créer `src/components/admin/<nom>/ecran.tsx`, qui rend `Cadre`.
2. Le déclarer dans `admin.components.views` de `src/cms/payload.config.ts`, puis `pnpm payload generate:importmap`.
3. L'ajouter au menu dans `entrees.ts`, avec son icône dans `icone.tsx`.
4. Mettre ses textes dans `src/content/admin/<nom>.ts`.
5. Commencer chaque action serveur par `exigerConnexion()` : une action est une adresse publique.
6. Ajouter l'adresse au test « un visiteur n'accède à rien » de `tests/admin.spec.ts`.

## À changer pour chaque client

- [ ] **Nom, logo, couleurs** : `marque.tsx`, `src/components/ui/logo.tsx`, `design-system.css`, « Mon site » dans `menu.tsx`.
- [ ] **Textes** : tout `src/content`. Chercher « Bertrand » et « La Rochelle » dans `src` : ces mots sont aussi dans quelques fichiers de `src/lib` et `src/cms`, dont les consignes données à l'IA.
- [ ] **Menu et accueil** : retirer les modules non choisis de `entrees.ts`, `navigation.tsx`, `tableau-de-bord.tsx` et `payload.config.ts`.
- [ ] **Facturation** : prestations et prix dans `src/content/admin/documents.ts`. Le module vaut pour une entreprise **en franchise de TVA**, avec des clients professionnels ou associations. Autre cas : revoir `docs/FACTURATION.md` et `src/lib/documents/regles.ts` avant de l'utiliser.
- [ ] **Obligation à venir** : à partir du 1er septembre 2027, une micro-entreprise doit passer par une plateforme agréée pour facturer un professionnel.
- [ ] **Mentions légales et confidentialité** : les données gardées changent avec les modules choisis.
- [ ] **Migrations** : repartir de zéro avec `pnpm payload migrate:create depart`, puis recopier à la main le SQL écrit pour les tables hors de Payload : `avis`, `besoins`, `besoins_prix`, `pdfs`, `fichiers`, `messages`, `signatures`, `compteurs`, schémas `espace` et `technique`, et les déclencheurs qui protègent factures et signatures.
- [ ] **Import de départ** : vider ou réécrire `src/cms/importer.ts`, qui range les projets et articles de ce site.
- [ ] **Versions** : repartir à 1.0 dans `src/content/admin/versions.ts`.

## Services et variables

Noms seulement. Les valeurs se posent dans l'hébergeur, jamais dans le dépôt. Chaque client a ses propres clés.

| Service | Variables | Pour |
|---|---|---|
| Postgres (Neon) | `DATABASE_URL` | tout |
| Payload | `PAYLOAD_SECRET`, longue et au hasard. La changer rend illisibles les codes et les clés chiffrés | tout |
| Stockage de fichiers (S3) | `S3_ADRESSE`, `S3_CLE`, `S3_SECRET` | images (compartiment public `images`), espace client (compartiment privé `clients`) |
| Resend | `RESEND_API_KEY`, `DEMANDES_EMAIL`, `DEMANDES_EXPEDITEUR` | prévenir d'une demande par e-mail ; pas encore branché ici |
| Vercel | `CMS_MIGRATION` | créer les tables, le temps d'une compilation |
| Groq, PostHog | aucune : la clé se colle dans l'administration, chiffrée | IA, visites |

## Mise en route

1. Base, stockage et variables en place, lancer `pnpm cms:installer`.
2. Ouvrir `/admin` et créer le compte du propriétaire **avant** la mise en ligne : la première personne qui arrive le crée.
3. Activer la double authentification et ranger les codes de secours.
4. Lancer les tests : `pnpm test`, puis `pnpm e2e` sur une base jetable. Les parcours vident et remplissent des tables : jamais sur une vraie base.
5. Essayer sur un vrai téléphone : ajouter une photo, traiter une demande, envoyer un devis.

## Règles à ne pas perdre

- Un seul niveau d'accès : connecté, ou rien. Un site à plusieurs rédacteurs demande d'ajouter des rôles.
- Une facture émise et un devis signé ne changent plus : la base elle-même le refuse.
- L'IA ne fait que des brouillons.
- Un client ne voit que ses données : son numéro vient de sa session, jamais de l'adresse.
- Le site public marche même sans base : il montre alors les textes du dépôt.
- Les aperçus et le site en ligne partagent la même base ici. Pour un client, mieux vaut une base d'essai séparée.

## Limites connues

- Pas de « mot de passe oublié » par e-mail tant que Resend n'est pas branché.
- Pas de TVA à facturer, d'avoir partiel ni de paiement en ligne.
- L'accessibilité de l'administration n'a pas été contrôlée.
