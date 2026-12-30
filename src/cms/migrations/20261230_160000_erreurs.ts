import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Journal des erreurs du site (src/lib/erreurs). Dans son propre schéma : ni Payload ni la sauvegarde du Drive ne le lisent. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE SCHEMA IF NOT EXISTS "technique";
  CREATE TABLE "technique"."erreurs" (
    "id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    "sorte" text NOT NULL,
    "lieu" text NOT NULL,
    "code" text NOT NULL,
    "trace" text NOT NULL,
    "version" text NOT NULL,
    "nombre" integer NOT NULL DEFAULT 1,
    "premiere" timestamptz NOT NULL DEFAULT now(),
    "derniere" timestamptz NOT NULL DEFAULT now(),
    UNIQUE ("sorte", "lieu", "code"));`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP SCHEMA "technique" CASCADE;`)
}
