-- Deux offres de plus dans le formulaire : contenu (photos, vidéos, réseaux) et formation.
alter table devis drop constraint if exists devis_type_projet_check;
alter table devis add constraint devis_type_projet_check check (type_projet in ('site', 'refonte', 'appli', 'identite', 'contenu', 'formation', 'autre'));
