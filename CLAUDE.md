# Règles du projet

Site vitrine de Bertrand Fouquet (La Rochelle). Il doit amener un visiteur à prendre contact. Univers spatial, rendu professionnel, effet marquant sur téléphone comme sur ordinateur.

## Avant de travailler

Lis seulement ce que ta tâche demande :

| Tâche | Lire |
|---|---|
| Prendre un lot | sa ligne dans `docs/ROADMAP.md` |
| Texte, page, formulaire | `docs/PRODUIT.md` |
| Interface : page, bouton, icône, formulaire, navigation | `docs/DESIGN_SYSTEM.md` |
| Direction artistique, animation, 3D | `docs/DESIGN.md` |
| Code, dépendance, donnée | `docs/ARCHITECTURE.md` |
| Référencement, métadonnées | `docs/SEO.md` |
| Article, blog, veille | `docs/BLOG.md` |
| Devis, facture, avoir | `docs/FACTURATION.md` |
| Reprendre l'administration pour un autre site, ou lui ajouter un module | `docs/ADMINISTRATION.md`, à tenir à jour |
| Événement de mesure | `docs/SUIVI.md` |
| Lancer d'autres agents | `docs/AGENTS.md` |

`docs/DECISIONS.md` fait foi en cas de contradiction. Ne tranche pas une question ouverte : prends l'hypothèse de travail qui y est notée.

## Règles

1. **Un lot, une branche, une PR.** Reste dans les dossiers du lot : d'autres agents travaillent en parallèle.
2. **Rien d'inventé.** Aucun client, avis, chiffre, délai ou garantie sans source. Marque le manque `[À FOURNIR : …]` et liste-le dans la PR. Une PR avec ce marqueur dans une page visible ne part pas en production.
3. **Peu de texte.** Français, vouvoiement, mots de tous les jours. Les plafonds sont dans `docs/PRODUIT.md`.
4. **Textes hors des composants**, dans `src/content/`.
5. **Dépôt public.** Ni clé, ni `.env`, ni numéro privé, ni donnée de prospect, y compris dans les tests et les captures.
6. **Le site fonctionne sans la 3D.** Titre, textes et contact sont dans le HTML ; la 3D arrive ensuite.
7. **`prefers-reduced-motion` est respecté** par chaque animation, et tout s'utilise au clavier.
8. **Pas de nouvelle dépendance** hors de la liste de `docs/ARCHITECTURE.md` sans une ligne dans `docs/DECISIONS.md`.
9. **Production seulement avec l'accord écrit de Bertrand.** Les aperçus Vercel sont libres.

## Priorité des consignes

Bertrand, puis ce fichier et `docs/`, puis les skills. Les skills tiers sont écrits pour l'anglais : garde leurs méthodes, ignore leurs règles de casse et de ponctuation anglaises (« Title Case », `&` pour « et »).

## Économie

- Prends le modèle le moins cher qui réussit la tâche (`docs/AGENTS.md`).
- Cherche avant de lire ; lis des extraits, pas des dossiers entiers.
- Après un échec de test, relance seulement ce qui a échoué. La suite complète passe une fois, avant la PR.
- Après deux tentatives ratées sur le même problème, arrête-toi et décris ce qui bloque.

## Fin de lot

Vérifie les critères du lot, coche-le dans la roadmap, ajoute ce qui se voit dans `src/content/admin/versions.ts` (page « Versions » de l'administration), et donne dans la PR : ce qui change pour le visiteur, ce qui a été vérifié et comment, ce qui manque. Pour un lot visuel, joins des captures à 390 px et 1440 px.
