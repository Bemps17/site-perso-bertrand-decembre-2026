-- Demandes « Être rappelé ». Aucune donnée au-delà de ce qu'il faut pour rappeler.
create table if not exists rappels (
  id bigint generated always as identity primary key,
  cree_le timestamptz not null default now(),
  telephone text not null check (telephone ~ '^\+[1-9][0-9]{7,14}$'),
  creneau text check (creneau in ('matin', 'midi', 'soir')),
  emplacement text not null,
  -- Empreinte de l'adresse IP, différente chaque jour : sert seulement à limiter les abus.
  empreinte text not null,
  courriel text not null default 'attente' check (courriel in ('attente', 'envoye', 'echec')),
  traite_le timestamptz
);

create index if not exists rappels_empreinte on rappels (empreinte, cree_le);
