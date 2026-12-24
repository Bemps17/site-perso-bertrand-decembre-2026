-- Réponses facultatives du formulaire détaillé : taille, fonctions, site actuel, budget, entreprise.
-- Leur forme est vérifiée par src/lib/contact/schema.ts avant l'écriture.
alter table devis add column if not exists precisions jsonb not null default '{}';
