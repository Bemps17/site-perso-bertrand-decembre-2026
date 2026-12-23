# Skills

Instructions et script tiers lus avant l'ajout, puis copiés sans modification à une version précise. Les dossiers `evals` n'ont pas été repris.

| Skill | Sert à | Origine | Version | Licence |
|---|---|---|---|---|
| `frontend-design` | éviter un rendu générique | [anthropics/skills](https://github.com/anthropics/skills) | `719bc4d` | Apache 2.0 |
| `cro` | parcours de contact, formulaires | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | `52e78c7` | MIT |
| `copywriting` | textes qui vendent, sans tics d'IA | même dépôt | `52e78c7` | MIT |
| `seo-audit` | contrôle du référencement, titres, recherche locale | même dépôt | `52e78c7` | MIT |
| `schema` | données structurées et leur prise en charge par Google | même dépôt | `52e78c7` | MIT |
| `gsap-react`, `gsap-scrolltrigger`, `gsap-performance` | animations, par l'éditeur de GSAP | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | `aed9cfd` | MIT |
| `web-design-guidelines` | contrôle d'interface et d'accessibilité | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | `18e8440` | MIT |
| `scene-3d` | règles 3D de ce site | écrit pour ce projet | | |

## Lus, sans être copiés

Leurs règles utiles sont résumées dans `DESIGN.md`, « Boutons et panneaux ». Les copier en entier coûterait plus de jetons pour rien.

| Skill | Ce qui a servi | Origine | Version | Licence |
|---|---|---|---|---|
| `liquid-glass` | courber le décor sur le bord du verre | [zettersten/skills](https://github.com/zettersten/skills) | `567c013` | MIT |
| `frontend-visual-glassmorphism-backdrop` | contraste, coût sur téléphone, repli sans flou | [freekheijting/frontend-design-claude-skill-package](https://github.com/freekheijting/frontend-design-claude-skill-package) | `de9f3e5` | MIT |

## Écartés

| Skill | Raison |
|---|---|
| `impeccable` | complet, mais il lance un programme fourni avec le skill. À revoir si Bertrand l'accepte |
| `react-three-fiber` (claudedesignskills) | surtout des généralités, long à charger ; remplacé par `scene-3d` |
| `react-best-practices` (Vercel) | utile pour un audit ponctuel, trop volumineux pour chaque tâche |
| `core-web-vitals` | les budgets de `ARCHITECTURE.md` suffisent au départ |

## Lus pour le blog et le référencement

Leurs règles utiles sont dans `BLOG.md` et `SEO.md`.

| Skill | Ce qui a servi | Pourquoi il n'est pas copié |
|---|---|---|
| `content-strategy` (marketingskills, `52e78c7`) | n'écrire que si l'on apporte quelque chose de plus | pensé pour une équipe et un éditeur de logiciels |
| `ai-seo` (marketingskills, `52e78c7`) | ce que citent les assistants IA | 230 Ko pour quelques règles utiles ici |
| [`claude-blog`](https://github.com/AgriciDaniel/claude-blog) (`c513e54`), seul `blog-write` a été lu | modèle d'article relu avant publication | 32 skills, 5 agents et de nombreux scripts à surveiller |
| [`claude-seo`](https://github.com/AgriciDaniel/claude-seo) (`f599db7`), contenu survolé | | même raison. À revoir pour un audit complet après le lancement |

`seo-audit` cite des outils payants et une commande `npx lighthouse` : aucun n'est nécessaire ici. Il vise l'anglais ; garder la méthode, pas ses modèles de titres.

## Mettre à jour

Lire le changement en entier avant de copier, surtout les scripts et les commandes réseau, puis noter la version ici. `web-design-guidelines` décrit un téléchargement de règles : ne pas le lancer pendant une tâche.
