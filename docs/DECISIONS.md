# Décisions

## Prises

| Date | Décision | Source |
|---|---|---|
| 23/12/2026 | Site vitrine qui vend des services, pas un portfolio | Bertrand |
| 23/12/2026 | L'univers spatial reste, en version professionnelle | Bertrand |
| 23/12/2026 | Nouveau dépôt ; les anciens ne sont pas modifiés | Bertrand |
| 23/12/2026 | Clients : artisans, commerces, PME, agences, débutants, professions libérales | Bertrand |
| 23/12/2026 | Contact : devis, rappel avec le seul numéro, WhatsApp | Bertrand |
| 23/12/2026 | Pas de paiement en ligne : on échange et on cadre d'abord | Bertrand |
| 23/12/2026 | Tarifs masqués, révélés par un bouton « Voir mes tarifs » suivi comme signal de conversion | Bertrand |
| 23/12/2026 | Suivi des conversions avec PostHog | Bertrand |
| 23/12/2026 | Hébergement Vercel, sans nom de domaine pour l'instant | Bertrand |

## Ouvertes

| Question | Hypothèse de travail | À trancher avant |
|---|---|---|
| Direction visuelle | « Lever de soleil », voir `DESIGN.md` | lot 2.2 |
| Porte de contact principale | Être rappelé | lot 2.1 |
| Montants des tarifs | en cours de vérification, `[À FOURNIR]` | lot 3.1 en production |
| Numéro WhatsApp à publier, délai de rappel | `[À FOURNIR]` | lot 2.1 en production |
| Mot pour décrire le métier | « designer et développeur web » ; l'IA est expliquée dans « Comment je travaille ». En novembre, « vibe coding » avait été écarté du site ; Bertrand l'emploie aujourd'hui | lot 2.4 |
| CMS | aucun au lancement, choix en phase 4 | lot 4.1 |
| Nom de domaine | adresse Vercel, site en `noindex` | lancement |
| Offre Vercel | gratuite pendant la construction | lancement |
| Photo de Bertrand | section prévue sans photo | lot 2.4 |

### Vercel et nom de domaine

L'offre gratuite de Vercel est réservée à un usage « personal or non-commercial » ([conditions, section 4](https://vercel.com/terms), consultées le 23 décembre 2026). Un site qui vend des services est commercial. Elle convient pour construire et montrer des aperçus ; au lancement, il faut l'offre Pro, affichée à 20 $ par mois et par développeur, ou un autre hébergeur.

Mieux vaut acheter le domaine avant d'ouvrir le site à Google : le référencement se construit alors directement sur la bonne adresse.

## Comparatif CMS

Bertrand veut gérer son site « à la WordPress ». Rien ne presse : le contenu passe par `src/content/`, donc le choix ne bloque aucun lot avant la phase 4.

| | Sanity | Payload | Back-office maison |
|---|---|---|---|
| Principe | service hébergé, éditeur intégré au site | CMS libre installé dans le site Next.js | écrans et base écrits pour ce site |
| Coût | gratuit, puis 15 $ par utilisateur et par mois | logiciel gratuit, on paie la base et l'hébergement | on paie la base, l'hébergement et le temps |
| Données | chez Sanity | dans notre base Postgres | dans notre base Postgres |
| Sécurité | connexion gérée par Sanity. **Offre gratuite : jeux de données publics uniquement** | connexion et droits fournis, mises à jour à notre charge | tout est à notre charge : connexion, droits, envoi de fichiers |
| Aisance d'édition | bonne | la plus proche de WordPress | ce qu'on aura le temps de construire |
| Travail | faible, déjà en place en novembre | moyen, déjà utilisé dans Modern-portfolio | fort, déjà tenté dans la refonte v1.0.0 |
| Risque | dépendance, contenu publié lisible par tous | montées de version avec Next.js | failles et entretien |

Sur l'inquiétude de Bertrand : un jeu de données public n'est pas une faille pour des textes déjà affichés sur le site. Il devient un problème si l'on y range des demandes de contact ou des documents clients. Règle quel que soit le choix : **aucune donnée de prospect dans un jeu de données public**. Prix et quotas : [Sanity](https://www.sanity.io/pricing), consultés le 23 décembre 2026.

**Recommandation : Payload.** Il donne l'expérience voulue et garde les données chez Bertrand. À confirmer au lot 4.1 par un essai : compatibilité avec la version de Next.js, temps de démarrage sur Vercel, poids. Si l'essai déçoit, repli sur Sanity. Le back-office maison a plus de sens comme produit à vendre que pour gérer ce site.
