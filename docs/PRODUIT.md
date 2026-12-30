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
- Identité visuelle : logo, charte graphique, enseigne, imprimés, échanges avec l'imprimeur
- En complément d'un projet, jamais seul : photos, petites vidéos, publications. Sur devis. Bertrand n'est ni photographe ni vidéaste : ne pas le présenter ainsi
- Coup de main : se servir de l'IA, automatiser, publier, être trouvé sur Google
- Maintenance à la demande

Bertrand se déplace quand le projet le mérite, jamais systématiquement : ne pas promettre une venue. Le déplacement est prévu dans le devis.

### Tarifs

Les tarifs ne s'affichent pas d'emblée. Un bouton **« Voir mes tarifs »** les révèle sur place, et ce clic compte comme un signe d'intérêt.

- Le bouton est dans les pages d'offre et dans la question « Combien ça coûte ? » de l'accueil. Il est secondaire : « Être rappelé » reste le bouton plein.
- Aucun numéro ni e-mail n'est demandé pour voir les prix. Un formulaire à cet endroit ferait fuir.
- Le panneau montre un prix de départ par offre, ce qu'il comprend, la mention de TVA, puis « Être rappelé » et « Demander un devis ».
- Les montants vivent dans `src/content/tarifs`, à un seul endroit.
- Un outil interne s'achète seul, sans site. Aucun prix affiché : Bertrand étudie le besoin, puis fait un devis. Le calcul de novembre ajoutait toujours le site : ne pas le reprendre tel quel.

Grille choisie par Bertrand le 23 décembre 2026, complétée le 24 pour l'identité visuelle :

| Prestation | Prix |
|---|---|
| Site d'une page | 750 € |
| Site de 4 pages | 1 200 € |
| Refonte | dès 750 € |
| Application ou outil sur mesure | sur devis, après étude du besoin |
| Espace client | 1 500 € |
| Suivi de projet en temps réel | 600 € |
| Back-office chantiers | 500 € |
| Devis en plusieurs étapes | 450 € |
| Site installable (PWA) | 400 € |
| Blog | 350 € |
| Référencement local | 300 € |
| Prise de rendez-vous | 250 € |
| 2 pages en plus | 240 € |
| Logo | dès 300 € |
| Logo et charte graphique | dès 550 € |
| Projet d'enseigne, hors fabrication | dès 200 € |
| Carte, flyer ou affiche, hors impression | dès 90 € |
| Maintenance à la demande | 45 €/h |

Remise de 10 % sur les packs.

### Coup de main, pas formation

Bertrand ne veut pas se déclarer formateur. La DREETS de Nouvelle-Aquitaine écarte de la formation professionnelle les « actions de conseil, audit, accompagnement, sensibilisation » ; elle retient trois critères réunis : des actifs, un parcours pédagogique qui mène à une montée en compétence mesurable, un objectif professionnel ([FAQ](https://nouvelle-aquitaine.dreets.gouv.fr/sites/nouvelle-aquitaine.dreets.gouv.fr/IMG/pdf/faq_jeveux_medeclarer-2.pdf)). L'administration juge au cas par cas, sur ce qui est fait et pas seulement sur le mot.

- Sur le site, dans les devis et les factures : « accompagnement » ou « coup de main », jamais « formation », « stage » ni « module ».
- Ce qui est vendu : installer, régler et montrer un outil sur les tâches du client. Ni programme, ni évaluation, ni attestation, ni groupe de stagiaires.
- Aucun financement annoncé (CPF, OPCO).

### Photos de salariés

Accord écrit de chaque personne reconnaissable avant toute publication, avec les supports et la durée ([CNIL](https://cnil.fr/cnil-direct/question/105)). L'absence d'accord suffit à ouvrir droit à réparation ([Cour de cassation, 14 février 2024, n° 22-18.014](https://www.editions-tissot.fr/actualite/droit-du-travail/droit-a-limage-la-seule-constatation-dune-atteinte-ouvre-droit-a-reparation)).

## Parcours

Le premier geste doit coûter le moins possible.

| Porte | Ce que le visiteur donne | Place |
|---|---|---|
| **Être rappelé** (principale) | son numéro, et s'il veut un créneau | en-tête, menu, fin de page |
| **WhatsApp** | rien, la conversation s'ouvre avec un message prérempli | à côté de la première |
| **Demander un devis** | quatre étapes au plus : projet, ce qu'il doit contenir (facultatif), besoin, coordonnées. Aucun prix affiché : le devis est fait par Bertrand | menu, pages d'offre |

Règles :

- « Être rappelé » s'ouvre sur place, sans changer de page. Un seul champ obligatoire.
- La confirmation dit ce qui va se passer. Le rappel est promis sous 24 heures.
- Une phrase sous le champ dit à quoi sert le numéro. Il ne sert à rien d'autre.
- Un seul bouton plein par écran.
- Si l'envoi échoue, la saisie est gardée et WhatsApp ou l'e-mail est proposé.

## Pages au lancement

| Page | Rôle |
|---|---|
| `/` | convaincre et faire prendre contact |
| `/sites-web` | vitrine et refonte |
| `/outils-sur-mesure` | outils internes, avec démonstrations |
| `/identite-visuelle` | logo, charte, enseigne et imprimés, avec Hangar 8 en preuve. Prix derrière « Voir mes tarifs », impression et fabrication à part |
| `/charte` | charte graphique de Bertrand, utilisable seule par un développeur ou un imprimeur, avec un dossier à télécharger. Hors du menu : on y vient par les réalisations et l'identité visuelle |
| `/aide-ia` | IA, automatisation, réseaux, Google |
| `/realisations` et `/realisations/[slug]` | preuves : 7 projets, pas 32 |
| `/a-propos` | qui est Bertrand, comment il travaille |
| `/essayer` | une première ébauche du site du visiteur, d’après son activité ; mène au devis. Aucun avis, prix ni horaire présenté comme vrai |
| `/devis` | formulaire en quatre étapes au plus |
| `/mentions-legales`, `/confidentialite` | obligations |

Le blog a sa phase dans la roadmap et son cadre dans [BLOG.md](BLOG.md). L'assistant IA du site de novembre n'est pas repris.

## Accueil

| # | Section | Répond à | Mots max |
|---|---|---|---|
| 1 | Premier écran : nom, « Caméléon du numérique », une phrase, un site qui change selon le métier | Qu'est-ce que c'est ? | 30 |
| 2 | Réalisations en situation | Est-il bon ? | 60 |
| 3 | Trois offres : site, outil interne, identité visuelle. Une plus discrète dessous : le coup de main | Est-ce pour moi ? | 135 |
| 4 | Déroulé en trois étapes (cinq sur la page des outils sur mesure) | Comment ça se passe ? | 60 |
| 5 | Bertrand, avec photo si accord | À qui je parle ? | 60 |
| 6 | Quatre questions, dont « Combien ça coûte ? » avec le bouton « Voir mes tarifs » | Et si… ? | 160 |
| 7 | Être rappelé | Je fais quoi ? | 25 |

## Preuves

Douze projets dans `src/content/realisations`. Les sept premiers (`vedettes`), choisis par Bertrand, défilent sur l'accueil ; la page montre aussi les autres, rangés en quatre groupes (sites, applis et outils, identité visuelle, expérimentations), chacun avec sa fiche, ses captures et parfois une courte vidéo de l'appli. Pour chacun : à qui il sert, ce qu'il règle, deux captures et un lien qui marche. Dire clairement si c'est un projet client, personnel ou un modèle de démonstration. Aucun avis client n'a été trouvé dans les dépôts : en obtenir deux ou trois vaut mieux que n'importe quel effet visuel.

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
- Règles détaillées, données structurées et mise en avant du service : [SEO.md](SEO.md).
- Tant que l'adresse est provisoire, le site reste en `noindex`. Au lancement, le site de novembre redirige vers le nouveau pour ne pas se faire concurrence.
