import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "cms"."enum_realisations_formats" ADD VALUE 'Identité visuelle';
  ALTER TYPE "cms"."enum_realisations_type" ADD VALUE 'identite';
  ALTER TYPE "cms"."enum__realisations_v_version_formats" ADD VALUE 'Identité visuelle';
  ALTER TYPE "cms"."enum__realisations_v_version_type" ADD VALUE 'identite';
  ALTER TYPE "cms"."enum_tarifs_liste_pour" ADD VALUE 'identite';
  ALTER TYPE "cms"."enum_tarifs_options_pour" ADD VALUE 'identite';
  ALTER TYPE "cms"."enum__tarifs_v_version_liste_pour" ADD VALUE 'identite';
  ALTER TYPE "cms"."enum__tarifs_v_version_options_pour" ADD VALUE 'identite';
  ALTER TYPE "cms"."enum_facturation_prestations_groupe" ADD VALUE 'identite' BEFORE 'suite';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."realisations_formats" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "cms"."enum_realisations_formats";
  CREATE TYPE "cms"."enum_realisations_formats" AS ENUM('Site web', 'Appli à installer', 'Appli Android');
  ALTER TABLE "cms"."realisations_formats" ALTER COLUMN "value" SET DATA TYPE "cms"."enum_realisations_formats" USING "value"::"cms"."enum_realisations_formats";
  ALTER TABLE "cms"."realisations" ALTER COLUMN "type" SET DATA TYPE text;
  ALTER TABLE "cms"."realisations" ALTER COLUMN "type" SET DEFAULT 'site'::text;
  DROP TYPE "cms"."enum_realisations_type";
  CREATE TYPE "cms"."enum_realisations_type" AS ENUM('site', 'outil');
  ALTER TABLE "cms"."realisations" ALTER COLUMN "type" SET DEFAULT 'site'::"cms"."enum_realisations_type";
  ALTER TABLE "cms"."realisations" ALTER COLUMN "type" SET DATA TYPE "cms"."enum_realisations_type" USING "type"::"cms"."enum_realisations_type";
  ALTER TABLE "cms"."_realisations_v_version_formats" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "cms"."enum__realisations_v_version_formats";
  CREATE TYPE "cms"."enum__realisations_v_version_formats" AS ENUM('Site web', 'Appli à installer', 'Appli Android');
  ALTER TABLE "cms"."_realisations_v_version_formats" ALTER COLUMN "value" SET DATA TYPE "cms"."enum__realisations_v_version_formats" USING "value"::"cms"."enum__realisations_v_version_formats";
  ALTER TABLE "cms"."_realisations_v" ALTER COLUMN "version_type" SET DATA TYPE text;
  ALTER TABLE "cms"."_realisations_v" ALTER COLUMN "version_type" SET DEFAULT 'site'::text;
  DROP TYPE "cms"."enum__realisations_v_version_type";
  CREATE TYPE "cms"."enum__realisations_v_version_type" AS ENUM('site', 'outil');
  ALTER TABLE "cms"."_realisations_v" ALTER COLUMN "version_type" SET DEFAULT 'site'::"cms"."enum__realisations_v_version_type";
  ALTER TABLE "cms"."_realisations_v" ALTER COLUMN "version_type" SET DATA TYPE "cms"."enum__realisations_v_version_type" USING "version_type"::"cms"."enum__realisations_v_version_type";
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "pour" SET DATA TYPE text;
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "pour" SET DEFAULT 'site'::text;
  DROP TYPE "cms"."enum_tarifs_liste_pour";
  CREATE TYPE "cms"."enum_tarifs_liste_pour" AS ENUM('site', 'appli');
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "pour" SET DEFAULT 'site'::"cms"."enum_tarifs_liste_pour";
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "pour" SET DATA TYPE "cms"."enum_tarifs_liste_pour" USING "pour"::"cms"."enum_tarifs_liste_pour";
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "pour" SET DATA TYPE text;
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "pour" SET DEFAULT 'site'::text;
  DROP TYPE "cms"."enum_tarifs_options_pour";
  CREATE TYPE "cms"."enum_tarifs_options_pour" AS ENUM('site', 'appli');
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "pour" SET DEFAULT 'site'::"cms"."enum_tarifs_options_pour";
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "pour" SET DATA TYPE "cms"."enum_tarifs_options_pour" USING "pour"::"cms"."enum_tarifs_options_pour";
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "pour" SET DATA TYPE text;
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "pour" SET DEFAULT 'site'::text;
  DROP TYPE "cms"."enum__tarifs_v_version_liste_pour";
  CREATE TYPE "cms"."enum__tarifs_v_version_liste_pour" AS ENUM('site', 'appli');
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "pour" SET DEFAULT 'site'::"cms"."enum__tarifs_v_version_liste_pour";
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "pour" SET DATA TYPE "cms"."enum__tarifs_v_version_liste_pour" USING "pour"::"cms"."enum__tarifs_v_version_liste_pour";
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "pour" SET DATA TYPE text;
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "pour" SET DEFAULT 'site'::text;
  DROP TYPE "cms"."enum__tarifs_v_version_options_pour";
  CREATE TYPE "cms"."enum__tarifs_v_version_options_pour" AS ENUM('site', 'appli');
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "pour" SET DEFAULT 'site'::"cms"."enum__tarifs_v_version_options_pour";
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "pour" SET DATA TYPE "cms"."enum__tarifs_v_version_options_pour" USING "pour"::"cms"."enum__tarifs_v_version_options_pour";
  ALTER TABLE "cms"."facturation_prestations" ALTER COLUMN "groupe" SET DATA TYPE text;
  ALTER TABLE "cms"."facturation_prestations" ALTER COLUMN "groupe" SET DEFAULT 'option'::text;
  DROP TYPE "cms"."enum_facturation_prestations_groupe";
  CREATE TYPE "cms"."enum_facturation_prestations_groupe" AS ENUM('site', 'option', 'appli', 'suite');
  ALTER TABLE "cms"."facturation_prestations" ALTER COLUMN "groupe" SET DEFAULT 'option'::"cms"."enum_facturation_prestations_groupe";
  ALTER TABLE "cms"."facturation_prestations" ALTER COLUMN "groupe" SET DATA TYPE "cms"."enum_facturation_prestations_groupe" USING "groupe"::"cms"."enum_facturation_prestations_groupe";`)
}
