import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Les besoins d'un client : ses réponses, le projet calculé (avec les prix du jour) et la proposition de Bertrand.
 * Écrit par src/lib/besoins/besoins.ts. L'API de Payload ne connaît pas ces tables.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "cms"."besoins" (
    "id" serial PRIMARY KEY,
    "client_id" integer NOT NULL REFERENCES "cms"."clients"("id") ON DELETE cascade,
    "devis_id" integer REFERENCES "cms"."documents"("id") ON DELETE set null,
    "reference" text NOT NULL UNIQUE,
    "statut" text NOT NULL DEFAULT 'brouillon' CHECK ("statut" IN ('brouillon', 'envoye', 'en-cours', 'termine', 'a-etudier', 'validee')),
    "reponses" jsonb NOT NULL DEFAULT '{}',
    "question" text NOT NULL DEFAULT 'but',
    "resultat" jsonb,
    "proposition" jsonb,
    "notes" text NOT NULL DEFAULT '' CHECK (length("notes") <= 5000),
    "cree_le" timestamptz NOT NULL DEFAULT now(),
    "modifie_le" timestamptz NOT NULL DEFAULT now(),
    "calcule_le" timestamptz,
    "valide_le" timestamptz,
    CHECK (("resultat" IS NULL) = ("calcule_le" IS NULL)),
    CHECK (("statut" IN ('termine', 'a-etudier', 'validee')) = ("resultat" IS NOT NULL)),
    CHECK (("statut" = 'validee') = ("valide_le" IS NOT NULL)),
    CHECK ("valide_le" IS NULL OR "proposition" IS NOT NULL));
  CREATE INDEX "besoins_client_idx" ON "cms"."besoins" ("client_id");
  CREATE INDEX "besoins_devis_idx" ON "cms"."besoins" ("devis_id");
  CREATE TABLE "cms"."besoins_prix" (
    "id" integer PRIMARY KEY DEFAULT 1 CHECK ("id" = 1),
    "prix" jsonb NOT NULL,
    "modifie_le" timestamptz NOT NULL DEFAULT now());
  DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sauvegarde') THEN
      GRANT SELECT ON "cms"."besoins", "cms"."besoins_prix" TO sauvegarde;
    END IF;
  END $$;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE "cms"."besoins", "cms"."besoins_prix";`)
}
