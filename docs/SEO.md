# Référencement

Vérifié le 23 décembre 2026. Tant que le site est une version de test, il reste en `noindex` : ces règles préparent le lancement.

## Une recherche par page

Hypothèses de départ. **Les volumes n'ont pas été mesurés** : le compte Semrush de Bertrand n'a plus d'unités. Le lot 3.5 les vérifie, avec Semrush ou l'outil de mots-clés de Google.

| Page | Recherche principale | Recherches proches |
|---|---|---|
| `/` | création de site internet à La Rochelle | freelance web La Rochelle, créateur de site La Rochelle |
| `/sites-web` | site vitrine et refonte de site à La Rochelle | site pour artisan |
| `/outils-sur-mesure` | application métier sur mesure | logiciel de pointage pour petite entreprise, mini-CRM |
| `/identite-visuelle` | création de logo et charte graphique à La Rochelle | enseigne, carte de visite, identité visuelle |
| `/aide-ia` | accompagnement à l'IA pour les entreprises à La Rochelle | automatiser, ChatGPT, réseaux sociaux |
| `/realisations` | exemples de sites et d'applis | |
| `/blog/[slug]` | la question de l'article | |

Deux pages ne visent pas la même recherche. Pas de page de ville : l'accueil et « Qui je suis » disent La Rochelle. Une page par ville avec le même texte est inutile : Google les traite comme des [pages satellites](https://developers.google.com/search/docs/essentials/spam-policies#doorway-abuse).

Sur « création site internet La Rochelle », une première recherche fait surtout ressortir des annuaires (Malt, Codeur, Sortlist, La Fabrique du Net). Un profil complet chez eux peut amener des visites avant que le site ne remonte.

## Chaque page

- Titre unique, la recherche au début, 60 caractères au plus. Description unique, 155 au plus. `src/lib/seo.ts` ajoute le nom du site quand il tient, et raccourcit une description trop longue.
- Un seul H1. Si le H1 est une accroche, le texte juste dessous nomme l'offre et la ville.
- Réponse à la question du visiteur dès les deux premières phrases.
- Adresse courte, en minuscules, qui ne change plus.
- Balise canonique vers elle-même, image de partage de 1200 × 630.
- Au moins un lien venant d'une autre page, avec un texte qui décrit la destination.
- Textes et liens dans le HTML envoyé par le serveur, sans attendre la 3D.

## Tout le site

- Plan du site : seulement les pages publiques et indexables, avec la vraie date de modification quand on la connaît (les articles).
- `robots.txt` : une règle ouverte pour tous, l'administration exclue. Les robots des assistants IA passent aussi.
- Vitesse : les budgets d'`ARCHITECTURE.md`.
- Après publication d'un article : plan du site et flux RSS à jour sans redéploiement.

## Données structurées

| Page | Type |
|---|---|
| Accueil | `ProfessionalService`, `WebSite` |
| Fiches, articles | `BreadcrumbList` |
| Article | `BlogPosting` : titre, image, dates, auteur |

- Uniquement ce qui est écrit sur la page. Aucune note ni aucun avis ajouté.
- Google exige une adresse pour l'[encart d'entreprise locale](https://developers.google.com/search/docs/appearance/structured-data/local-business). Si Bertrand ne publie pas la sienne, on met la ville et la zone couverte, et on accepte de ne pas avoir cet encart.
- `FAQPage` n'apporte plus rien dans Google : l'affichage des questions a [disparu le 7 mai 2026](https://www.seroundtable.com/google-drops-faq-rich-results-41298.html). Les questions restent sur les pages, pour les visiteurs.
- Dans le JSON-LD, échapper `<` en `\u003c`.
- Contrôle : [test de Google](https://search.google.com/test/rich-results) et [validateur schema.org](https://validator.schema.org/).

## Assistants IA

ChatGPT, Claude et les réponses de Google citent des pages claires et sourcées. Rien de spécial à installer : une réponse directe en tête de partie, un auteur nommé, des dates, des sources. Pas de `llms.txt` au départ.

## Le référencement, un service à montrer

Bertrand veut le mettre en avant. L'offre existe déjà dans `PRODUIT.md` : « Référencement local », 300 €, et « Blog », 350 €.

- Sur `/sites-web`, un besoin : « On ne vous trouve pas sur Google ».
- Dire ce qui est fait : pages réglées pour les recherches de la ville, fiche Google, mesure des visites.
- Ne jamais promettre une première place ni un délai. Personne ne peut les garantir.
- Le blog sert d'exemple. Les résultats du site seront montrés quand ils existeront, avec leur source.

## Au lancement

1. Nom de domaine d'abord, puis ouverture à Google : domaine ajouté dans Vercel, `ADRESSE_SITE` posé, `INDEXABLE` à `true`, puis nouvelle mise en ligne. L'adresse `.vercel.app` redirige vers le domaine (réglage Vercel), sinon le site existe en double.
2. Search Console et Bing Webmaster : déclarer le site, envoyer le plan.
3. Fiche Google : vrai nom, bonne catégorie, zone desservie. L'adresse du domicile reste masquée.
4. Redirections depuis le site de novembre, article par article si l'un d'eux est repris.
5. Après quatre semaines : recherches, pages vues dans Google, clics. Améliorer d'abord les pages classées entre la 8e et la 20e place.
