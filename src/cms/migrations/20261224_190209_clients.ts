import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_clients_metier" AS ENUM('batiment', 'commerce', 'hebergement', 'loisirs', 'bien-etre', 'association', 'services', 'autre');
  CREATE TYPE "cms"."enum_clients_etape" AS ENUM('a-contacter', 'contacte', 'interesse', 'rdv', 'devis', 'gagne', 'perdu');
  CREATE TYPE "cms"."enum_clients_origine" AS ENUM('site', 'saisie', 'fichier', 'annuaire');
  CREATE TYPE "cms"."enum_echanges_sorte" AS ENUM('appel', 'message', 'email', 'rdv', 'note', 'demande', 'etape', 'opposition');
  CREATE TABLE "cms"."clients" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"interlocuteur" varchar,
  	"telephone" varchar,
  	"email" varchar,
  	"site" varchar,
  	"adresse" varchar,
  	"code_postal" varchar,
  	"ville" varchar,
  	"siret" varchar,
  	"naf" varchar,
  	"metier" "cms"."enum_clients_metier",
  	"notes" varchar,
  	"etape" "cms"."enum_clients_etape" DEFAULT 'a-contacter' NOT NULL,
  	"action" varchar,
  	"action_le" timestamp(3) with time zone,
  	"origine" "cms"."enum_clients_origine" DEFAULT 'saisie' NOT NULL,
  	"origine_detail" varchar,
  	"dernier_echange" timestamp(3) with time zone NOT NULL,
  	"ne_plus_contacter" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."echanges" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"client_id" integer NOT NULL,
  	"sorte" "cms"."enum_echanges_sorte" NOT NULL,
  	"texte" varchar,
  	"le" timestamp(3) with time zone NOT NULL,
  	"demande" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "clients_id" integer;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "echanges_id" integer;
  ALTER TABLE "cms"."echanges" ADD CONSTRAINT "echanges_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "cms"."clients"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "clients_telephone_idx" ON "cms"."clients" USING btree ("telephone");
  CREATE INDEX "clients_email_idx" ON "cms"."clients" USING btree ("email");
  CREATE UNIQUE INDEX "clients_siret_idx" ON "cms"."clients" USING btree ("siret");
  CREATE INDEX "clients_etape_idx" ON "cms"."clients" USING btree ("etape");
  CREATE INDEX "clients_action_le_idx" ON "cms"."clients" USING btree ("action_le");
  CREATE INDEX "clients_dernier_echange_idx" ON "cms"."clients" USING btree ("dernier_echange");
  CREATE INDEX "clients_updated_at_idx" ON "cms"."clients" USING btree ("updated_at");
  CREATE INDEX "clients_created_at_idx" ON "cms"."clients" USING btree ("created_at");
  CREATE INDEX "echanges_client_idx" ON "cms"."echanges" USING btree ("client_id");
  CREATE UNIQUE INDEX "echanges_demande_idx" ON "cms"."echanges" USING btree ("demande");
  CREATE INDEX "echanges_updated_at_idx" ON "cms"."echanges" USING btree ("updated_at");
  CREATE INDEX "echanges_created_at_idx" ON "cms"."echanges" USING btree ("created_at");
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_clients_fk" FOREIGN KEY ("clients_id") REFERENCES "cms"."clients"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_echanges_fk" FOREIGN KEY ("echanges_id") REFERENCES "cms"."echanges"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_clients_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("clients_id");
  CREATE INDEX "payload_locked_documents_rels_echanges_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("echanges_id");`)
  // La sauvegarde du Drive lit avec son propre compte, absent en local et dans la CI.
  await db.execute(sql`
  DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sauvegarde') THEN
      GRANT SELECT ON "cms"."clients", "cms"."echanges" TO sauvegarde;
    END IF;
  END $$;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."clients" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."echanges" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."clients" CASCADE;
  DROP TABLE "cms"."echanges" CASCADE;
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_clients_fk";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_echanges_fk";
  
  DROP INDEX "cms"."payload_locked_documents_rels_clients_id_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_echanges_id_idx";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "clients_id";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "echanges_id";
  DROP TYPE "cms"."enum_clients_metier";
  DROP TYPE "cms"."enum_clients_etape";
  DROP TYPE "cms"."enum_clients_origine";
  DROP TYPE "cms"."enum_echanges_sorte";`)
}
