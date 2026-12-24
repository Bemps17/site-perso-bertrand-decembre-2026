import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * L'avis d'un client et l'accord pour montrer son logo : une ligne par client, écrite depuis son espace (src/lib/avis).
 * L'API de Payload ne connaît pas cette table : personne ne peut y ajouter un avis à la place d'un client.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "cms"."avis" (
    "client_id" integer PRIMARY KEY REFERENCES "cms"."clients"("id") ON DELETE cascade,
    "travail" text NOT NULL CHECK (length("travail") BETWEEN 1 AND 120),
    "termine_le" date NOT NULL,
    "demande_le" timestamptz NOT NULL DEFAULT now(),
    "texte" text CHECK (length("texte") BETWEEN 1 AND 1000),
    "auteur" text,
    "fonction" text,
    "accord" text,
    "ecrit_le" timestamptz,
    "modifie_le" timestamptz,
    "publie_le" timestamptz,
    "motif" text,
    "en_avant" boolean NOT NULL DEFAULT false,
    "reponse" text CHECK (length("reponse") BETWEEN 1 AND 1000),
    "logo_nom" text,
    "logo_accord" text,
    "logo_accord_le" timestamptz,
    "logo_image_id" integer UNIQUE REFERENCES "cms"."images"("id") ON DELETE set null,
    "logo_fond" text NOT NULL DEFAULT 'clair' CHECK ("logo_fond" IN ('clair', 'sombre')),
    CHECK (("texte" IS NULL) = ("auteur" IS NULL) AND ("texte" IS NULL) = ("accord" IS NULL) AND ("texte" IS NULL) = ("ecrit_le" IS NULL)),
    CHECK ("texte" IS NOT NULL OR ("publie_le" IS NULL AND "motif" IS NULL AND "reponse" IS NULL AND NOT "en_avant")),
    CHECK ("publie_le" IS NULL OR "motif" IS NULL),
    CHECK (("logo_accord_le" IS NULL) = ("logo_accord" IS NULL) AND ("logo_accord_le" IS NULL) = ("logo_nom" IS NULL)),
    CHECK ("logo_image_id" IS NULL OR "logo_accord_le" IS NOT NULL));
  DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sauvegarde') THEN
      GRANT SELECT ON "cms"."avis" TO sauvegarde;
    END IF;
  END $$;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE "cms"."avis";`)
}
