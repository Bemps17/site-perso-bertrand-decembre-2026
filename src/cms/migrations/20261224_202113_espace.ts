import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * L'espace client vit hors de Payload : son API ne peut ni le lire ni y écrire (src/lib/espace).
 * Les accès (mots de passe, sessions) ont leur propre schéma, que la sauvegarde du Drive ne lit pas.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE SCHEMA "espace";
  CREATE TABLE "espace"."acces" (
    "client_id" integer PRIMARY KEY REFERENCES "cms"."clients"("id") ON DELETE cascade,
    "email" text UNIQUE,
    "mot_de_passe" text,
    "invitation" text UNIQUE,
    "invitation_fin" timestamptz,
    "invite_le" timestamptz NOT NULL DEFAULT now(),
    "ouvert_le" timestamptz,
    "vu_le" timestamptz,
    CHECK (("ouvert_le" IS NULL) = ("mot_de_passe" IS NULL) AND ("ouvert_le" IS NULL) = ("email" IS NULL)));
  CREATE TABLE "espace"."sessions" (
    "empreinte" text PRIMARY KEY,
    "client_id" integer NOT NULL REFERENCES "espace"."acces"("client_id") ON DELETE cascade,
    "cree_le" timestamptz NOT NULL DEFAULT now(),
    "fin" timestamptz NOT NULL);
  CREATE INDEX "sessions_client" ON "espace"."sessions" ("client_id");
  CREATE TABLE "espace"."essais" ("id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY, "cle" text NOT NULL, "le" timestamptz NOT NULL DEFAULT now());
  CREATE INDEX "essais_cle" ON "espace"."essais" ("cle", "le");

  CREATE TABLE "cms"."messages" (
    "id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    "client_id" integer NOT NULL REFERENCES "cms"."clients"("id") ON DELETE cascade,
    "du_client" boolean NOT NULL,
    "texte" text NOT NULL CHECK (length("texte") BETWEEN 1 AND 4000),
    "cree_le" timestamptz NOT NULL DEFAULT now(),
    "lu_le" timestamptz);
  CREATE INDEX "messages_client" ON "cms"."messages" ("client_id", "id");
  CREATE TABLE "cms"."fichiers" (
    "id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    "client_id" integer NOT NULL REFERENCES "cms"."clients"("id") ON DELETE cascade,
    "du_client" boolean NOT NULL,
    "nom" text NOT NULL CHECK (length("nom") BETWEEN 1 AND 150),
    "type" text NOT NULL,
    "taille" integer NOT NULL CHECK ("taille" > 0),
    "cle" uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    "cree_le" timestamptz NOT NULL DEFAULT now(),
    "pret_le" timestamptz,
    "lu_le" timestamptz);
  CREATE INDEX "fichiers_client" ON "cms"."fichiers" ("client_id", "id");`)
  // La preuve d'une signature ne change pas et ne s'efface pas, quel que soit le code qui l'appelle.
  await db.execute(sql`
  CREATE TABLE "cms"."signatures" (
    "document_id" integer PRIMARY KEY REFERENCES "cms"."documents"("id") ON DELETE restrict,
    "nom" text NOT NULL CHECK (length("nom") BETWEEN 2 AND 120),
    "email" text NOT NULL,
    "accord" text NOT NULL,
    "signe_le" timestamptz NOT NULL DEFAULT now(),
    "ip" text NOT NULL,
    "navigateur" text NOT NULL,
    "acces_ouvert_le" timestamptz NOT NULL,
    "connecte_le" timestamptz NOT NULL,
    "empreinte" text NOT NULL,
    "pdf" bytea NOT NULL,
    "pdf_empreinte" text NOT NULL);
  CREATE FUNCTION "cms"."garder_signatures"() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
    RAISE EXCEPTION 'Une signature ne change plus (document %)', OLD.document_id;
  END $$;
  CREATE TRIGGER "garder_signatures" BEFORE UPDATE OR DELETE ON "cms"."signatures" FOR EACH ROW EXECUTE FUNCTION "cms"."garder_signatures"();`)
  await db.execute(sql`
  DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sauvegarde') THEN
      GRANT SELECT ON "cms"."messages", "cms"."fichiers", "cms"."signatures" TO sauvegarde;
    END IF;
  END $$;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE "cms"."signatures";
  DROP FUNCTION "cms"."garder_signatures"();
  DROP TABLE "cms"."fichiers";
  DROP TABLE "cms"."messages";
  DROP SCHEMA "espace" CASCADE;`)
}
