# Suivi avec PostHog

PostHog reste l'outil du projet. Son offre gratuite comprend chaque mois 1 million d'événements, 5 000 enregistrements de session, 1 million de requêtes pour les tests A/B, sans carte bancaire ([tarifs](https://posthog.com/pricing), consultés le 23 décembre 2026). Ces quotas sont partagés entre les projets d'un même compte. Un second outil alourdirait la page sans répondre à une question nouvelle.

Le nouveau site reprend le projet PostHog du site de novembre (hébergé en Europe ; l'offre gratuite n'en permet qu'un). Novembre n'y envoie plus rien depuis le 23 décembre 2026, à la demande de Bertrand. La propriété `site = decembre-2026` sépare les nouveaux chiffres des anciens.

## Mise en route

La mesure est active seulement si `NEXT_PUBLIC_POSTHOG_CLE` est renseignée. Elle est dans Vercel, pour la production seulement ; la changer demande une nouvelle publication. La clé publique est dans PostHog, réglages du projet. Le mode sans cookie y est déjà activé.

## Comment ça marche

`mesurer()` signale un événement dans la page. `src/lib/mesure/envoi.ts` le garde, charge PostHog une fois la page prête, puis transmet. Tout passe par `/ingest`, sur l'adresse du site ; `src/proxy.ts` y retire les cookies. Coupés : clics automatiques, enregistrements de session, tests A/B, scripts venus d'ailleurs. Avant de charger PostHog, `envoi.ts` demande à `/ici` la ville et le pays (en-têtes de Vercel) : sans cookie, PostHog ne les donne pas. Ils accompagnent chaque événement (`ville`, `pays`). `/ici` répond 204 à un appareil connecté à l'administration : les visites de Bertrand ne comptent pas. Mesurés sans rien faire : pages vues, départs, vitesse (Web Vitals).

## L'indicateur principal

**Taux de contact** = visiteurs ayant réussi au moins une prise de contact ÷ visiteurs. Un clic WhatsApp compte à part : on sait que la conversation s'est ouverte, pas que le message est parti.

**Taux d'intérêt pour les tarifs** = visiteurs ayant cliqué sur « Voir mes tarifs » ÷ visiteurs. C'est un signal d'intention, compté à part des contacts.

## Événements

| Événement | Quand | Propriétés |
|---|---|---|
| `contact_ouvert` | une porte s'ouvre | `porte` : rappel ; `emplacement` (le devis est une page : sa vue suffit) |
| `tarifs_ouverts` | clic sur « Voir mes tarifs » | `emplacement` |
| `rappel_commence` | premier caractère saisi | `emplacement` |
| `rappel_envoye` | confirmé par le serveur | `emplacement`, `creneau_choisi` (oui/non) |
| `whatsapp_clique` | clic | `emplacement` |
| `devis_etape` | étape validée | `etape` (projet, precisions, besoin), `type_projet` |
| `devis_envoye` | confirmé par le serveur | `type_projet` |
| `ebauche_creee` | une ébauche de site s’affiche (`/essayer`) | `famille` : famille de métiers, jamais le texte saisi |
| `ebauche_voulue` | clic sur « Je veux ce site » | `famille` |
| `contact_echec` | envoi raté | `porte`, `raison` (code) |
| `realisation_vue` | fiche ouverte | `slug` |
| `demo_ouverte` | lien vers un outil en ligne | `slug` |
| `scene_niveau` | à l'arrivée, puis si la 3D est abandonnée en route | `niveau` : complet, allege, fixe ; `raison` |

`emplacement` : `hero`, `entete`, `menu`, `offre`, `realisation`, `faq`, `tarifs`, `fin_page`, `devis`, `a_propos`.

## Le tableau de l'administration

`/admin/visites` lit PostHog à chaque ouverture : une requête, une ligne par visite (`src/lib/visites/posthog.ts`), puis tout est calculé sur le serveur (`resume.ts`). La clé personnelle de Bertrand (droit « Query : Read » seulement) se colle dans la page. Elle est chiffrée dans `payload_kv`, comme celle de Groq, donc hors sauvegarde.

Ce qu'il ne peut pas dire : le nom d'un visiteur, ni s'il est déjà venu un autre jour. L'empreinte de PostHog change chaque jour.

## Tableaux dans PostHog

1. **Entonnoir rappel** : page vue, `contact_ouvert`, `rappel_commence`, `rappel_envoye`, par appareil.
2. **Portes** : part de chaque porte et de chaque emplacement.
3. **Tarifs** : `tarifs_ouverts`, puis contact ou départ. Beaucoup de départs après ouverture : prix ou présentation à revoir.
4. **3D et contact** : taux de contact et Web Vitals par `niveau`. Si la 3D fait baisser le contact, on l'allège.
5. **Origine** : contacts par source de visite.

## Vie privée

- Mode sans cookie et sans bannière, choisi par Bertrand le 25 décembre 2026.
- Bouton « Ne plus compter mes visites » sur `/confidentialite`, demandé par la [CNIL](https://www.cnil.fr/sites/default/files/2025-07/outil_d_auto-evaluation_mesure_d_audience.pdf). Le refus reste dans le navigateur (`src/lib/mesure/refus.ts`). La ville est la précision la plus fine qu'elle admet.
- `/espace` et `/admin` ne sont jamais mesurés.
- Les enregistrements de session restent coupés tant que le consentement n'est pas traité : c'est une question juridique, pas un réglage.
- Aucune donnée personnelle dans un événement. `confidentialite.ts` retire ce qui ressemble à un e-mail ou un numéro, même dans l'adresse de la page, et `tests/mesure.spec.ts` le vérifie sur ce qui part vraiment.
- Mesure active seulement en production : les aperçus n'ont pas la clé.

## Tests A/B

Pas avant d'avoir assez de visites. Avec quelques centaines par mois, un test A/B ne conclut pas : regarder l'entonnoir et parler aux prospects apprend davantage.
