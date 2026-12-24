import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Appareils de confiance de l'administration (src/cms/appareils.ts). Dans `espace` : la sauvegarde du Drive ne lit pas les accès. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "espace"."appareils" (
    "session" text PRIMARY KEY,
    "compte_id" integer NOT NULL REFERENCES "cms"."comptes"("id") ON DELETE cascade,
    "nom" text NOT NULL,
    "cree_le" timestamptz NOT NULL DEFAULT now(),
    "vu_le" timestamptz NOT NULL DEFAULT now());`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE "espace"."appareils";`)
}
