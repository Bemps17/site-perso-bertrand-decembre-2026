import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_accueil" SET DEFAULT 'Non utilisé';
  ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_accroche" SET DEFAULT 'Non utilisé';
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_accueil" SET DEFAULT 'Non utilisé';
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_accroche" SET DEFAULT 'Non utilisé';
  ALTER TABLE "cms"."comptes" ADD COLUMN "double_active" boolean DEFAULT false;
  ALTER TABLE "cms"."comptes" ADD COLUMN "double_secret" varchar;
  ALTER TABLE "cms"."comptes" ADD COLUMN "double_attente" varchar;
  ALTER TABLE "cms"."comptes" ADD COLUMN "double_pas" numeric;
  ALTER TABLE "cms"."comptes" ADD COLUMN "double_codes" jsonb;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_accueil" DROP DEFAULT;
  ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_accroche" DROP DEFAULT;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_accueil" DROP DEFAULT;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_accroche" DROP DEFAULT;
  ALTER TABLE "cms"."comptes" DROP COLUMN "double_active";
  ALTER TABLE "cms"."comptes" DROP COLUMN "double_secret";
  ALTER TABLE "cms"."comptes" DROP COLUMN "double_attente";
  ALTER TABLE "cms"."comptes" DROP COLUMN "double_pas";
  ALTER TABLE "cms"."comptes" DROP COLUMN "double_codes";`)
}
