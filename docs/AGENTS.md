# Agents et modèles

But : payer le prix fort seulement là où il change le résultat.

## Prix, par million de jetons

| Modèle | Entrée | Sortie | Par rapport à Sonnet |
|---|---|---|---|
| Haiku 5.5, demande jusqu'à 100 000 jetons | 0,10 $ | 0,50 $ | 20 fois moins |
| Haiku 5.5, au-delà | 0,50 $ | 2,50 $ | 4 fois moins |
| Sonnet 5.6 | 2 $ | 10 $ | référence |
| Opus 5.6 | 4 $ | 20 $ | 2 fois plus |
| Fable 5.2 | 8 $ | 40 $ | 4 fois plus |

[Tarifs de l'API Claude](https://platform.claude.com/docs/en/about-claude/pricing), relevés le 23 décembre 2026. Un abonnement compte autrement, mais l'ordre de grandeur guide le choix. Haiku coûte cinq fois plus dès que la demande dépasse 100 000 jetons : lui donner des tâches courtes et des fichiers précis.

## Qui fait quoi

Les définitions sont dans `.claude/agents/`.

| Rôle | Modèle | Lui confier | Ne pas lui confier |
|---|---|---|---|
| contenu | Haiku | recherches simples, ranger des textes, balises alt, métadonnées, conversions JSON, corrections | la promesse du premier écran |
| controle | Haiku | lancer lint, tests, build, résumer les échecs | corriger un bug |
| redacteur | Sonnet | textes qui vendent : accueil, offres, réalisations | inventer une preuve |
| integrateur | Sonnet | pages, composants, formulaires, SEO, mesure, CI | la scène 3D |
| relecteur | Sonnet | relire une PR : bugs, accessibilité, conversion | réécrire le code |
| scene-3d | Opus | shaders, lumière, caméra, performance GPU | une page ordinaire |

La direction artistique et l'arbitrage entre lots se font dans la conversation principale, sur Opus. Fable et l'effort maximal ne s'emploient que si Bertrand le demande.

## Choisir en trois questions

1. La réponse est-elle vérifiable par une commande ou une liste ? **Haiku**.
2. Faut-il suivre un modèle existant dans le dépôt ? **Sonnet**.
3. Faut-il inventer, ou bien une erreur se verrait-elle au premier écran ? **Opus**.

Si un agent échoue deux fois, monter d'un modèle en lui donnant le constat d'échec, pas toute la conversation.

## Travailler en parallèle

- Deux agents en même temps seulement si leurs lots ne touchent pas les mêmes dossiers. La colonne « Dossiers » de la roadmap sert à cela.
- Chaque agent qui écrit a sa propre copie du dépôt (worktree). Elle part de la branche par défaut : fusionner le socle avant de lancer la suite.
- Trois agents qui écrivent au plus. Au-delà, relire et fusionner coûte plus que le temps gagné.
- `package.json`, les couleurs et `src/app/layout.tsx` n'ont qu'un propriétaire à la fois : le lot en cours sur le socle.

## Donner une tâche

Un agent démarre sans l'historique. Lui écrire :

```
Lot : 2.1
But : ce que le visiteur pourra faire
Fichiers : ceux à lire, ceux à modifier
Terminé quand : critères de la roadmap
Hors sujet : ce qu'il ne doit pas toucher
Rendre : résumé de 10 lignes, commandes lancées, points manquants
```

## Skills

Pour toute interface, `docs/DESIGN_SYSTEM.md` passe avant un skill de design.

Chaque agent précharge celui de son métier. Pour le reste, charger seulement l'utile : `copywriting` pour les textes, `cro` pour un formulaire ou une page de vente, `frontend-design` pour une direction visuelle, `gsap-*` pour une animation, `web-design-guidelines` pour une relecture. Chaque skill chargé occupe du contexte et se paie.
