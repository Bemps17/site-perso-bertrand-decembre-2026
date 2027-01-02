import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Le lien personnel qui ouvre un seul questionnaire. Seule son empreinte est gardée, hors de la sauvegarde, comme les accès.
 * `fini_le` : le client a terminé. `lu_le` : Bertrand l'a vu.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "espace"."besoins_liens" (
    "besoin_id" integer PRIMARY KEY REFERENCES "cms"."besoins"("id") ON DELETE cascade,
    "empreinte" text UNIQUE,
    "cree_le" timestamptz NOT NULL DEFAULT now(),
    "fin" timestamptz,
    "fini_le" timestamptz,
    "lu_le" timestamptz,
    CHECK (("empreinte" IS NULL) = ("fin" IS NULL)));`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE "espace"."besoins_liens";`)
}
