-- Une offre de plus dans le formulaire : coup de main (IA, outils).
alter table devis drop constraint if exists devis_type_projet_check;
alter table devis add constraint devis_type_projet_check check (type_projet in ('site', 'refonte', 'appli', 'identite', 'aide', 'autre'));
