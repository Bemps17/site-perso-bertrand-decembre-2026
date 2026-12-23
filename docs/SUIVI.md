# Suivi avec PostHog

PostHog reste l'outil du projet. Son offre gratuite comprend chaque mois 1 million d'événements, 5 000 enregistrements de session, 1 million de requêtes pour les tests A/B, sans carte bancaire ([tarifs](https://posthog.com/pricing), consultés le 23 décembre 2026). Ces quotas sont partagés entre les projets d'un même compte. Un second outil alourdirait la page sans répondre à une question nouvelle.

À faire : créer un projet PostHog séparé de celui de novembre, hébergé en Europe.

## L'indicateur principal

**Taux de contact** = visiteurs ayant réussi au moins une prise de contact ÷ visiteurs. Un clic WhatsApp compte à part : on sait que la conversation s'est ouverte, pas que le message est parti.

**Taux d'intérêt pour les tarifs** = visiteurs ayant cliqué sur « Voir mes tarifs » ÷ visiteurs. C'est un signal d'intention, compté à part des contacts.

## Événements

| Événement | Quand | Propriétés |
|---|---|---|
| `contact_ouvert` | une porte s'ouvre | `porte` : rappel, devis ; `emplacement` |
| `tarifs_ouverts` | clic sur « Voir mes tarifs » | `emplacement`, `offre` |
| `rappel_commence` | premier caractère saisi | `emplacement` |
| `rappel_envoye` | confirmé par le serveur | `emplacement`, `creneau_choisi` (oui/non) |
| `whatsapp_clique` | clic | `emplacement` |
| `devis_etape` | étape validée | `etape`, `type_projet` |
| `devis_envoye` | confirmé par le serveur | `type_projet` |
| `contact_echec` | envoi raté | `porte`, `raison` (code) |
| `realisation_vue` | fiche ouverte | `slug` |
| `demo_ouverte` | lien vers un outil en ligne | `slug` |
| `scene_niveau` | une fois par visite | `niveau` : complet, allege, fixe ; `raison` |

`emplacement` : `hero`, `barre_mobile`, `menu`, `offre`, `realisation`, `faq`, `tarifs`, `fin_page`.

## Tableaux

1. **Entonnoir rappel** : page vue, `contact_ouvert`, `rappel_commence`, `rappel_envoye`, par appareil.
2. **Portes** : part de chaque porte et de chaque emplacement.
3. **Tarifs** : `tarifs_ouverts`, puis contact ou départ. Beaucoup de départs après ouverture : prix ou présentation à revoir.
4. **3D et contact** : taux de contact et Web Vitals par `niveau`. Si la 3D fait baisser le contact, on l'allège.
5. **Origine** : contacts par source de visite.

## Vie privée

- Mode sans cookie, comme en novembre. Les enregistrements de session restent coupés tant que le consentement n'est pas traité : c'est une question juridique, pas un réglage.
- Aucune donnée personnelle dans un événement. Un test automatique refuse les valeurs qui ressemblent à un e-mail ou un numéro.
- Mesure active seulement en production.

## Tests A/B

Pas avant d'avoir assez de visites. Avec quelques centaines par mois, un test A/B ne conclut pas : regarder l'entonnoir et parler aux prospects apprend davantage.
