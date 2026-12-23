# Architecture

## Technologies

Versions publiées sur npm le 23 décembre 2026. Le lot 1.1 a installé et figé Next.js, React, TypeScript, Tailwind et les outils de test. Chaque lot ajoute les siennes quand il s'en sert.

| Besoin | Choix | Version |
|---|---|---|
| Site | Next.js (App Router) + React | 16.5 / 19.3 |
| Langage | TypeScript strict | 6.0 (les règles ESLint de Next.js refusent la 7) |
| Styles | Tailwind CSS | 4.3 |
| 3D | three + @react-three/fiber | 0.188 / 9.8 |
| Animation | CSS, dont les animations liées au défilement. gsap + @gsap/react (3.15 / 2.1) seulement si le CSS ne suffit pas | |
| Icônes | lucide-react, seulement par `src/components/ui/icone.tsx` | 1.96 |
| Validation | zod, version `zod/mini`, chargée à l'ouverture du formulaire | 4.6 |
| E-mail | Resend, par son API | sans bibliothèque |
| Base de données | Neon Postgres 18, projet neuf à Francfort, avec `pg` | 8.23 |
| CMS (phase 4) | Payload | 3.97, compatible Next.js 16.4.5 et plus |
| Mesure | posthog-js, version réduite, chargée après la page | 1.467 |
| Contrôle du code | ESLint + eslint-config-next | 9.39 / 16.5 |
| Tests | Vitest + Playwright | 5.1 / 1.66 |
| Hébergement | Vercel | voir `DECISIONS.md` |

`@react-three/fiber` 9.8 exige React inférieur à 19.4 : ne pas dépasser. `@react-three/drei` s'importe composant par composant, seulement si l'écrire soi-même coûte plus cher. GSAP suffit : pas de seconde bibliothèque d'animation.

## Dossiers

```
src/app/            pages, métadonnées, actions serveur
src/content/        textes et données typés, seul point d'accès au contenu
src/components/ui/  boutons, champs, éléments communs
src/app/design-system.css   styles réutilisables, décrits dans DESIGN_SYSTEM.md
src/components/navigation/ en-tête et menu du téléphone
src/components/sections/  sections de page
src/components/contact/   être rappelé, WhatsApp
src/components/devis/     demande de devis en trois étapes
src/scene/          tout le code 3D, chargé en différé
src/components/page/      gabarit de page, pied de page, pages légales, données structurées
src/components/realisations/ écrans, galerie, vidéo de démonstration
src/lib/            mesure, SEO, envoi des demandes
public/media/       images et vidéos optimisées
tests/              parcours Playwright
```

Les pages lisent le contenu par les fonctions de `src/content/`. Au début elles renvoient des fichiers du dépôt ; plus tard, Payload. Les pages ne changent pas.

## 3D

- Un seul `<canvas>`, monté une fois, derrière le contenu, `aria-hidden`.
- Import dynamique sans rendu serveur, après l'affichage du titre.
- Trois niveaux : **complet**, **allégé** (résolution et effets réduits), **image fixe** (mouvement réduit, économie de données, WebGL absent ou images par seconde trop basses).
- Rendu arrêté hors écran et onglet caché.
- Une image fixe de la même scène occupe la place dès le HTML : ni trou, ni décalage.


Le détail est dans le skill `scene-3d`.

## Budgets

Ce sont des objectifs, mesurés sur l'aperçu Vercel en profil mobile, médiane de trois passages.

| Mesure | Limite |
|---|---|
| LCP | 2,5 s |
| INP | 200 ms (en laboratoire : temps de blocage sous 200 ms) |
| CLS | 0,1 |
| JavaScript initial, compressé | 170 Ko |
| Paquet 3D, compressé, en différé | 280 Ko |
| Médias du premier écran, mobile | 500 Ko |
| Fluidité sur téléphone milieu de gamme | 50 images/s, jamais sous 30 |

Un dépassement bloque la PR, sauf décision notée dans `DECISIONS.md`.

## Demandes de contact

1. Validation dans le navigateur et sur le serveur avec le même schéma zod.
2. Protection contre les robots : champ piège, délai minimal, limite par adresse IP, puis Turnstile si nécessaire.
3. **Enregistrement d'abord, e-mail ensuite** : si Resend tombe, la demande n'est pas perdue. Base : le projet Neon neuf, partagé plus tard avec Payload.
4. Seules les données utiles au rappel sont gardées. Durée de conservation : `[À FOURNIR]`, à inscrire dans `src/content/legal`.
5. Aucun numéro, nom, e-mail ou message dans PostHog, les journaux ou les URL.

## Régions

La base et les fonctions Vercel sont à Francfort (`fra1` côté Vercel). Régler la région dès la création du projet Vercel : le site de novembre exécutait ses fonctions aux États-Unis, loin de sa base.

## Sécurité

- Secrets uniquement dans les variables Vercel ; `.env.example` liste les noms sans valeur.
- En-têtes : CSP, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options`.
- Chaque action serveur valide ses entrées et vérifie ses droits elle-même.
- Analyse de secrets et des dépendances dans la CI.

## Qualité

La CI lance : lint, types, tests, build, puis les parcours Playwright à 390 et 1440 px. Parcours obligatoires : être rappelé, WhatsApp, devis, navigation au clavier, mouvement réduit, WebGL désactivé.
