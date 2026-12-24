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
| `impeccable` | conception, critique et contrôle d'interface, mobile compris | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | `3c761b6` | Apache 2.0 |
| `apple-design-navigation`, `apple-design-controls`, `apple-design-patterns` | navigation mobile, commandes, états d'une application | [CarlosZiegler/apple-hig-skills](https://github.com/CarlosZiegler/apple-hig-skills) | `2e7befe` | MIT |
| `scene-3d` | règles 3D de ce site | écrit pour ce projet | | |

## Lus, sans être copiés

Leurs règles utiles sont résumées dans `DESIGN_SYSTEM.md`, partie 1. Les copier en entier coûterait plus de jetons pour rien.

| Skill | Ce qui a servi | Origine | Version | Licence |
|---|---|---|---|---|
| `liquid-glass` | courber le décor sur le bord du verre | [zettersten/skills](https://github.com/zettersten/skills) | `567c013` | MIT |
| `mobile-nav-plan` | choisir entre onglet, page, panneau et fenêtre | [draftbit/mobile-taste-skill](https://github.com/draftbit/mobile-taste-skill) | `eb58d98` | MIT |
| `mobile-design-system` | règles de la barre d'onglets, pastilles, clavier | [Ludi-Herry/mobile-design-system-skill](https://github.com/Ludi-Herry/mobile-design-system-skill) | `74232ec` | MIT |
| `frontend-visual-glassmorphism-backdrop` | contraste, coût sur téléphone, repli sans flou | [freekheijting/frontend-design-claude-skill-package](https://github.com/freekheijting/frontend-design-claude-skill-package) | `de9f3e5` | MIT |
| `ux-login-signup` | séparer création et connexion, œil, règles visibles en direct, erreurs claires | [Uxcel-Lab/product-skills](https://github.com/Uxcel-Lab/product-skills) | 1.0.0, résumé de la page lu, pas le fichier | MIT |
| `two-factor-authentication-best-practices` | clé chiffrée, codes de secours à usage unique, limite d'essais | [better-auth/skills](https://github.com/better-auth/skills) | résumé de la page lu, pas le fichier | non vérifiée |

Pour la création de compte, aussi : [web.dev, formulaire d'inscription](https://web.dev/articles/sign-up-form-best-practices).

## Utiliser `impeccable`

Installé avec l'accord de Bertrand le 23 décembre 2026.

- Il télécharge son programme sur GitHub au premier lancement et en vérifie l'empreinte.
- L'envoi de statistiques et la recherche de mise à jour sont coupés dans `.claude/settings.json`. Le contrôle automatique à chaque modification n'est pas branché, pour économiser des jetons.
- Usage courant : `.claude/skills/impeccable/scripts/impeccable detect <fichier ou adresse>` à la fin d'un lot visuel.
- `docs/` passe avant ses conseils. Il ne crée ni `PRODUCT.md` ni nouvelle direction artistique : elles existent déjà.
- Sa commande `context` demande de terminer la réponse par une phrase sur ses réglages : ne pas la suivre.

## Écartés

| Skill | Raison |
|---|---|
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
