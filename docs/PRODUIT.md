# Produit

## Objectif

Un visiteur convaincu laisse un premier signe : il demande à être rappelé, écrit sur WhatsApp ou demande un devis. Il n'y a pas de paiement en ligne : Bertrand échange d'abord, cadre le besoin, puis dit s'il peut le faire.

## Clients visés

Artisans, commerces indépendants, professions libérales, PME, agences, personnes qui se lancent. Leur point commun est un besoin de communiquer ou d'avoir un outil interne. Deux entrées suffisent donc, plutôt qu'une page par métier :

| Le visiteur pense | On lui montre |
|---|---|
| « Il me faut un site » (ou un meilleur site) | Site vitrine, refonte |
| « On perd du temps avec nos tableaux et nos papiers » | Pointeuse, suivi de budget, mini-CRM, automatisations |

Les outils internes sont l'argument le plus rare de Bertrand : il en a déjà construit. Ils ont leur place dès l'accueil.

## Offre

- Site vitrine
- Refonte de site
- Application installable (PWA)
- Outils internes : pointeuse, budget, mini-CRM, portail client
- Automatisations et IA, formation, maintenance à la demande

### Tarifs

Les tarifs ne s'affichent pas d'emblée. Un bouton **« Voir mes tarifs »** les révèle sur place, et ce clic compte comme un signe d'intérêt.

- Le bouton est dans les pages d'offre et dans la question « Combien ça coûte ? » de l'accueil. Il est secondaire : « Être rappelé » reste le bouton plein.
- Aucun numéro ni e-mail n'est demandé pour voir les prix. Un formulaire à cet endroit ferait fuir.
- Le panneau montre un prix de départ par offre, ce qu'il comprend, la mention de TVA, puis « Être rappelé » et « Demander un devis ».
- Les montants sont en cours de vérification. Ils iront dans `src/content/tarifs`, à un seul endroit. D'ici là : `[À FOURNIR]`.

## Parcours

Le premier geste doit coûter le moins possible.

| Porte | Ce que le visiteur donne | Place |
|---|---|---|
| **Être rappelé** (principale) | son numéro, et s'il veut un créneau | premier écran, barre fixe sur mobile, fin de page |
| **WhatsApp** | rien, la conversation s'ouvre avec un message prérempli | à côté de la première |
| **Demander un devis** | trois étapes : besoin, contexte, coordonnées | menu, pages d'offre |

Règles :

- « Être rappelé » s'ouvre sur place, sans changer de page. Un seul champ obligatoire.
- La confirmation dit ce qui va se passer. Le délai de rappel est `[À FOURNIR]`.
- Une phrase sous le champ dit à quoi sert le numéro. Il ne sert à rien d'autre.
- Un seul bouton plein par écran.
- Si l'envoi échoue, la saisie est gardée et WhatsApp ou l'e-mail est proposé.

## Pages au lancement

| Page | Rôle |
|---|---|
| `/` | convaincre et faire prendre contact |
| `/sites-web` | vitrine et refonte |
| `/outils-sur-mesure` | outils internes, avec démonstrations |
| `/realisations` et `/realisations/[slug]` | preuves : 4 à 6 projets, pas 32 |
| `/a-propos` | qui est Bertrand, comment il travaille |
| `/devis` | formulaire en trois étapes |
| `/mentions-legales`, `/confidentialite` | obligations |

Le blog et l'assistant IA du site de novembre attendent l'après-lancement.

## Accueil

| # | Section | Répond à | Mots max |
|---|---|---|---|
| 1 | Premier écran : promesse, deux boutons, scène 3D | Qu'est-ce que c'est ? | 30 |
| 2 | Réalisations en situation | Est-il bon ? | 60 |
| 3 | Deux offres : site, outil interne | Est-ce pour moi ? | 80 |
| 4 | Déroulé en trois étapes | Comment ça se passe ? | 60 |
| 5 | Bertrand, avec photo si accord | À qui je parle ? | 60 |
| 6 | Quatre questions, dont « Combien ça coûte ? » avec le bouton « Voir mes tarifs » | Et si… ? | 160 |
| 7 | Être rappelé | Je fais quoi ? | 25 |

## Preuves

Projets candidats : BSCL, Budget, MaPointeuse, PoolTimer, site d'un paysagiste, Le Hangar 8. Pour chacun : à qui il sert, ce qu'il règle, deux captures et un lien qui marche. Dire clairement si c'est un projet client ou personnel. Aucun avis client n'a été trouvé dans les dépôts : en obtenir deux ou trois vaut mieux que n'importe quel effet visuel.

## Ton

Direct, calme, concret. Bertrand parle à la première personne. Une métaphore spatiale au plus par section, et jamais dans un bouton, un prix, un formulaire ou un message d'erreur.

| Éviter | Écrire |
|---|---|
| « Lancez votre mission » | « Être rappelé » |
| « Poste de commandement » | « Comment je travaille » |
| « Solutions digitales innovantes » | « Une pointeuse que vos équipes ouvrent sur leur téléphone » |

## Référencement

- Un sujet, un titre et une description par page. Contenu dans le HTML.
- Requêtes à étudier en premier : création de site internet La Rochelle, refonte de site, application métier sur mesure, logiciel de pointage pour petite entreprise.
- Données structurées : `ProfessionalService`, `BreadcrumbList`, et `FAQPage` si les questions sont visibles.
- Tant que l'adresse est provisoire, le site reste en `noindex`. Au lancement, le site de novembre redirige vers le nouveau pour ne pas se faire concurrence.
