# Prototypes du premier écran

Deux scènes à comparer sur `/prototypes`. Tout ce qui sert seulement à la comparaison est retiré après le choix : `src/app/prototypes`, `src/content/prototypes.ts`, `tests/prototypes.spec.ts`, `public/media/prototypes`, ce fichier et la scène écartée.

| | Lever de soleil | Atelier en orbite |
|---|---|---|
| Principe | un seul shader : planète, air, villes, soleil | un site en verre s'assemble devant l'aube |
| Geste | déplace le soleil | incline le site |
| Défilement | le soleil monte, la planète s'éclaire | les couches du site s'écartent |
| Coût | calcul par pixel, 1 appel de dessin | peu de calcul, plus d'objets et de textures |

## Mesures du 23 décembre 2026

Serveur local, écran de 390 px, poids compressés.

| | Lever de soleil | Atelier en orbite | Limite |
|---|---|---|---|
| Paquet 3D, en différé | 248 Ko | 247 Ko | 280 Ko |
| Images, avec 3D | 0 | 22 Ko | 500 Ko |
| Images, version fixe | 14 Ko | 52 Ko | 500 Ko |

**La fluidité n'est pas mesurée** : la machine de test n'a pas de carte graphique. Elle se lit en bas de chaque prototype, sur un vrai téléphone. Sur cette machine trop lente, la scène baisse sa résolution, puis passe seule à l'image fixe, comme prévu.

## Réglages dans l'adresse

- `?niveau=complet`, `allege` ou `fixe` impose un niveau et coupe l'adaptation automatique.
- `&arret` montre l'état final sans mouvement. `scripts/images-fixes.mjs` s'en sert pour fabriquer les images fixes.
