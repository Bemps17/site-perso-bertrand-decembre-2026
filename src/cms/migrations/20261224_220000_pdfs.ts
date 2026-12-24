import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Le PDF de chaque document finalisé, pour que la sauvegarde du Drive le range dans le dossier du client (src/lib/documents/copies.ts). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "cms"."pdfs" (
    "document_id" integer PRIMARY KEY REFERENCES "cms"."documents"("id") ON DELETE cascade,
    "nom" text NOT NULL,
    "signe" boolean NOT NULL,
    "pdf" bytea NOT NULL);
  DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sauvegarde') THEN
      GRANT SELECT ON "cms"."pdfs" TO sauvegarde;
    END IF;
  END $$;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE "cms"."pdfs";`)
}
