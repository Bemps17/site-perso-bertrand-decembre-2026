import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "cms"."enum_tarifs_liste_pour" ADD VALUE 'contenu';
  ALTER TYPE "cms"."enum_tarifs_liste_pour" ADD VALUE 'formation';
  ALTER TYPE "cms"."enum_tarifs_options_pour" ADD VALUE 'contenu';
  ALTER TYPE "cms"."enum_tarifs_options_pour" ADD VALUE 'formation';
  ALTER TYPE "cms"."enum__tarifs_v_version_liste_pour" ADD VALUE 'contenu';
  ALTER TYPE "cms"."enum__tarifs_v_version_liste_pour" ADD VALUE 'formation';
  ALTER TYPE "cms"."enum__tarifs_v_version_options_pour" ADD VALUE 'contenu';
  ALTER TYPE "cms"."enum__tarifs_v_version_options_pour" ADD VALUE 'formation';
  ALTER TYPE "cms"."enum_facturation_prestations_groupe" ADD VALUE 'contenu' BEFORE 'suite';
  ALTER TYPE "cms"."enum_facturation_prestations_groupe" ADD VALUE 'formation' BEFORE 'suite';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "pour" SET DATA TYPE text;
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "pour" SET DEFAULT 'site'::text;
  DROP TYPE "cms"."enum_tarifs_liste_pour";
  CREATE TYPE "cms"."enum_tarifs_liste_pour" AS ENUM('site', 'appli', 'identite');
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "pour" SET DEFAULT 'site'::"cms"."enum_tarifs_liste_pour";
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "pour" SET DATA TYPE "cms"."enum_tarifs_liste_pour" USING "pour"::"cms"."enum_tarifs_liste_pour";
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "pour" SET DATA TYPE text;
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "pour" SET DEFAULT 'site'::text;
  DROP TYPE "cms"."enum_tarifs_options_pour";
  CREATE TYPE "cms"."enum_tarifs_options_pour" AS ENUM('site', 'appli', 'identite');
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "pour" SET DEFAULT 'site'::"cms"."enum_tarifs_options_pour";
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "pour" SET DATA TYPE "cms"."enum_tarifs_options_pour" USING "pour"::"cms"."enum_tarifs_options_pour";
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "pour" SET DATA TYPE text;
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "pour" SET DEFAULT 'site'::text;
  DROP TYPE "cms"."enum__tarifs_v_version_liste_pour";
  CREATE TYPE "cms"."enum__tarifs_v_version_liste_pour" AS ENUM('site', 'appli', 'identite');
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "pour" SET DEFAULT 'site'::"cms"."enum__tarifs_v_version_liste_pour";
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "pour" SET DATA TYPE "cms"."enum__tarifs_v_version_liste_pour" USING "pour"::"cms"."enum__tarifs_v_version_liste_pour";
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "pour" SET DATA TYPE text;
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "pour" SET DEFAULT 'site'::text;
  DROP TYPE "cms"."enum__tarifs_v_version_options_pour";
  CREATE TYPE "cms"."enum__tarifs_v_version_options_pour" AS ENUM('site', 'appli', 'identite');
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "pour" SET DEFAULT 'site'::"cms"."enum__tarifs_v_version_options_pour";
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "pour" SET DATA TYPE "cms"."enum__tarifs_v_version_options_pour" USING "pour"::"cms"."enum__tarifs_v_version_options_pour";
  ALTER TABLE "cms"."facturation_prestations" ALTER COLUMN "groupe" SET DATA TYPE text;
  ALTER TABLE "cms"."facturation_prestations" ALTER COLUMN "groupe" SET DEFAULT 'option'::text;
  DROP TYPE "cms"."enum_facturation_prestations_groupe";
  CREATE TYPE "cms"."enum_facturation_prestations_groupe" AS ENUM('site', 'option', 'appli', 'identite', 'suite');
  ALTER TABLE "cms"."facturation_prestations" ALTER COLUMN "groupe" SET DEFAULT 'option'::"cms"."enum_facturation_prestations_groupe";
  ALTER TABLE "cms"."facturation_prestations" ALTER COLUMN "groupe" SET DATA TYPE "cms"."enum_facturation_prestations_groupe" USING "groupe"::"cms"."enum_facturation_prestations_groupe";`)
}
