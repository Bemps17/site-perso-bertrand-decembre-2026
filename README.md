# Site vitrine de Bertrand Fouquet

Site qui présente et vend les services de Bertrand Fouquet, designer, intégrateur et développeur web à La Rochelle : sites vitrines, refontes, outils internes et applications installables.

État au 23 décembre 2026 : **page provisoire avec la scène 3D « Lever de soleil »**. La suite est dans [la roadmap](docs/ROADMAP.md).

## Lancer le site

Il faut Node 22 et pnpm 10.

| Commande | Effet |
|---|---|
| `pnpm install` puis `pnpm dev` | site en local, sur http://localhost:3000 |
| `pnpm lint`, `pnpm types`, `pnpm test` | contrôles rapides |
| `pnpm build` puis `pnpm budget` | version finale, puis poids du JavaScript |
| `node scripts/image-fixe.mjs` | refait l'image fixe après un changement de la scène |
| `pnpm e2e` | parcours à 390 et 1440 px, après `pnpm build`. Ceux du contact demandent `DATABASE_URL` (base de test, jamais la vraie) et `WHATSAPP_NUMERO` au build |

## Documents

| Document | Ce qu'on y trouve |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Règles communes à tous les agents |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Lots de travail, ordre, modèle conseillé, critères de fin |
| [docs/PRODUIT.md](docs/PRODUIT.md) | Clients visés, offre, parcours vers la prise de contact |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Couleurs, boutons, icônes, navigation, formulaires |
| [docs/DESIGN.md](docs/DESIGN.md) | Direction artistique et règles d'animation |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Technologies, dossiers, budgets de performance, sécurité |
| [docs/SUIVI.md](docs/SUIVI.md) | Événements PostHog et indicateurs |
| [docs/AGENTS.md](docs/AGENTS.md) | Quel agent et quel modèle pour quelle tâche |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Décisions prises, questions ouvertes, CMS |
| [docs/AUDIT.md](docs/AUDIT.md) | Bilan des huit anciens dépôts |
| [docs/SKILLS.md](docs/SKILLS.md) | Skills installés, origine, licence |
