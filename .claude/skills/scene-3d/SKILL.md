---
name: scene-3d
description: Règles de la scène 3D de ce site (WebGL 2 et shaders, sans bibliothèque). À utiliser pour créer, modifier ou accélérer tout ce qui est dans src/scene.
---

# Scène 3D

## Montage

- Un seul `<canvas>` (`toile.tsx`), chargé par import dynamique sans rendu serveur, après l'affichage du titre. Tout est dessiné par un shader sur un triangle : `aube` pour le mode sombre, `jour` pour le mode clair, `cameleon` pour la peau, sur une seconde toile posée par-dessus.
- `peindre.ts` place l'astre et l'horizon. `decor.ts` reçoit du premier écran la couleur de la lumière et la hauteur de l'astre : **jamais derrière un texte**.
- L'image fixe existe par mode et par orientation. Après un changement de cadrage, les refaire avec `scripts/image-fixe.mjs`.
- Le canvas est `aria-hidden` et sans `pointer-events`. Écoute le pointeur sur la fenêtre, pour ne jamais voler un clic ou un défilement.

## Niveaux

Décide avant de télécharger la 3D :

| Condition | Niveau |
|---|---|
| `prefers-reduced-motion`, `saveData`, pas de WebGL 2, « Effets allégés » choisi dans le menu | fixe, sans charger la 3D |
| écran tactile ou peu de mémoire | allégé |
| sinon | complet |

Mesure ensuite le temps d'image pendant deux secondes. Trop lent : baisse la résolution, puis les effets, puis passe en fixe. Ne remonte pas pendant la visite, l'image clignoterait. Envoie `scene_niveau` une fois.

## Réglages

| | Allégé | Complet |
|---|---|---|
| Densité de pixels max | 1,5 | 2 |
| Pas de calcul du shader | réduits | complets |

Ce sont des points de départ : la mesure sur un vrai téléphone décide.

## Lumière et matière

- Une lumière principale, le soleil. Sa direction est un uniforme partagé par tous les shaders, et par le CSS si un reflet doit suivre.
- Atmosphère : diffusion simplifiée dans le shader, avec un bord fin. Un halo épais et uniforme fait dessin animé.
- Étoiles : tailles et éclats inégaux, peu nombreuses, éteintes près du soleil.
- Dégradés sombres : ajoute un léger bruit pour éviter les bandes.
- Pas de couleur saturée sur une grande surface.

## Boucle de rendu

- Aucun `setState` dans la boucle. Modifie les références et les uniformes.
- Aucune création d'objet par image : réutilise vecteurs et couleurs.
- Mouvement calculé avec `delta`, plafonné pour le retour d'onglet.
- Le défilement écrit une progression de 0 à 1 dans une référence ; la scène la lit et l'amortit. Une seule source de progression.
- Arrêt hors écran, onglet caché et fenêtre ouverte.
- Libère le contexte au démontage.
- Gère la perte du contexte WebGL : retour à l'image fixe.

## Fichiers

- Shaders et géométries simples d'abord. Modèle : glTF compressé. Textures : KTX2 ou WebP, 1024 px au plus en allégé.
- Note l'origine et la licence de chaque fichier externe dans `public/media/CREDITS.md`.

## Vérifier

1. Captures à 390 et 1440 px, au début, au milieu et à la fin du défilement.
2. Titre lisible sur la zone la plus claire de la scène.
3. Mouvement réduit et WebGL coupé : page complète, sans erreur en console.
4. Poids du paquet 3D comparé au budget de `docs/ARCHITECTURE.md`.
5. Changement de page répété dix fois : la mémoire ne monte pas.
