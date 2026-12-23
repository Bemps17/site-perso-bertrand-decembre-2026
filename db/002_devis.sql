-- Demandes de devis. Un nom, un moyen de répondre et le besoin : rien de plus.
create table if not exists devis (
  id bigint generated always as identity primary key,
  cree_le timestamptz not null default now(),
  type_projet text not null check (type_projet in ('site', 'refonte', 'appli', 'autre')),
  besoin text not null check (length(besoin) between 1 and 2000),
  echeance text check (echeance in ('vite', 'trimestre', 'libre')),
  nom text not null check (length(nom) between 1 and 100),
  telephone text check (telephone ~ '^\+[1-9][0-9]{7,14}$'),
  email text check (length(email) <= 200),
  -- Même empreinte que pour les rappels : sert seulement à limiter les abus.
  empreinte text not null,
  courriel text not null default 'attente' check (courriel in ('attente', 'envoye', 'echec')),
  traite_le timestamptz,
  check (telephone is not null or email is not null)
);

create index if not exists devis_empreinte on devis (empreinte, cree_le);
