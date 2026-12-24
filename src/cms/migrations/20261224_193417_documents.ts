import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_documents_sorte" AS ENUM('devis', 'facture', 'avoir');
  CREATE TYPE "cms"."enum_documents_part" AS ENUM('tout', 'acompte', 'solde');
  CREATE TYPE "cms"."enum_documents_etat" AS ENUM('brouillon', 'emis', 'accepte', 'refuse', 'paye', 'annule');
  CREATE TYPE "cms"."enum_documents_moyen" AS ENUM('virement', 'cheque', 'especes', 'carte');
  CREATE TYPE "cms"."enum_facturation_prestations_groupe" AS ENUM('site', 'option', 'appli', 'suite');
  ALTER TYPE "cms"."enum_echanges_sorte" ADD VALUE 'document';
  CREATE TABLE "cms"."documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"client_id" integer NOT NULL,
  	"sorte" "cms"."enum_documents_sorte" NOT NULL,
  	"part" "cms"."enum_documents_part" DEFAULT 'tout' NOT NULL,
  	"etat" "cms"."enum_documents_etat" DEFAULT 'brouillon' NOT NULL,
  	"numero" varchar,
  	"source_id" integer,
  	"contenu" jsonb NOT NULL,
  	"fige" jsonb,
  	"net" numeric,
  	"empreinte" varchar,
  	"emis_le" timestamp(3) with time zone,
  	"limite_le" timestamp(3) with time zone,
  	"repondu_le" timestamp(3) with time zone,
  	"paye_le" timestamp(3) with time zone,
  	"moyen" "cms"."enum_documents_moyen",
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."facturation_prestations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"detail" varchar,
  	"prix" numeric NOT NULL,
  	"groupe" "cms"."enum_facturation_prestations_groupe" DEFAULT 'option' NOT NULL
  );
  
  CREATE TABLE "cms"."facturation" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar DEFAULT 'Bertrand Fouquet',
  	"siret" varchar,
  	"en_cours" boolean DEFAULT false,
  	"adresse" varchar,
  	"code_postal" varchar DEFAULT '17000',
  	"ville" varchar DEFAULT 'La Rochelle',
  	"email" varchar,
  	"telephone" varchar,
  	"iban" varchar,
  	"bic" varchar,
  	"acompte" numeric DEFAULT 30 NOT NULL,
  	"validite" numeric DEFAULT 30 NOT NULL,
  	"paiement" numeric DEFAULT 30 NOT NULL,
  	"autres_mentions" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "documents_id" integer;
  ALTER TABLE "cms"."documents" ADD CONSTRAINT "documents_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "cms"."clients"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."documents" ADD CONSTRAINT "documents_source_id_documents_id_fk" FOREIGN KEY ("source_id") REFERENCES "cms"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."facturation_prestations" ADD CONSTRAINT "facturation_prestations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."facturation"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "documents_client_idx" ON "cms"."documents" USING btree ("client_id");
  CREATE INDEX "documents_etat_idx" ON "cms"."documents" USING btree ("etat");
  CREATE UNIQUE INDEX "documents_numero_idx" ON "cms"."documents" USING btree ("numero");
  CREATE INDEX "documents_source_idx" ON "cms"."documents" USING btree ("source_id");
  CREATE INDEX "documents_updated_at_idx" ON "cms"."documents" USING btree ("updated_at");
  CREATE INDEX "documents_created_at_idx" ON "cms"."documents" USING btree ("created_at");
  CREATE INDEX "facturation_prestations_order_idx" ON "cms"."facturation_prestations" USING btree ("_order");
  CREATE INDEX "facturation_prestations_parent_id_idx" ON "cms"."facturation_prestations" USING btree ("_parent_id");
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "cms"."documents"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("documents_id");`)
  // Un numéro par document, sans trou : le compteur avance dans la même transaction que l'émission.
  await db.execute(sql`
  CREATE TABLE "cms"."compteurs" ("cle" text PRIMARY KEY, "valeur" integer NOT NULL CHECK ("valeur" > 0));`)
  // La loi interdit de changer une facture émise. La base le refuse elle-même, quel que soit le code qui l'appelle.
  await db.execute(sql`
  CREATE FUNCTION "cms"."garder_documents"() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
    IF OLD.numero IS NULL THEN
      IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
      RETURN NEW;
    END IF;
    IF TG_OP = 'DELETE' THEN
      IF OLD.sorte <> 'devis' THEN RAISE EXCEPTION 'Une facture ou un avoir ne se supprime pas (%)', OLD.numero; END IF;
      RETURN OLD;
    END IF;
    IF NEW.etat = 'brouillon'
      OR (NEW.client_id, NEW.sorte, NEW.part, NEW.numero, NEW.contenu, NEW.fige, NEW.net, NEW.empreinte, NEW.emis_le, NEW.limite_le)
      IS DISTINCT FROM (OLD.client_id, OLD.sorte, OLD.part, OLD.numero, OLD.contenu, OLD.fige, OLD.net, OLD.empreinte, OLD.emis_le, OLD.limite_le)
    THEN RAISE EXCEPTION 'Un document finalisé ne change plus (%)', OLD.numero; END IF;
    RETURN NEW;
  END $$;
  CREATE TRIGGER "garder_documents" BEFORE UPDATE OR DELETE ON "cms"."documents" FOR EACH ROW EXECUTE FUNCTION "cms"."garder_documents"();
  ALTER TABLE "cms"."documents" ADD CONSTRAINT "documents_finalise" CHECK (
    (etat = 'brouillon') = (numero IS NULL) AND (numero IS NULL OR (fige IS NOT NULL AND net IS NOT NULL AND emis_le IS NOT NULL AND empreinte IS NOT NULL)));`)
  // La sauvegarde du Drive lit avec son propre compte, absent en local et dans la CI.
  await db.execute(sql`
  DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sauvegarde') THEN
      GRANT SELECT ON "cms"."documents", "cms"."compteurs", "cms"."facturation", "cms"."facturation_prestations" TO sauvegarde;
    END IF;
  END $$;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DELETE FROM "cms"."echanges" WHERE "sorte" = 'document';
  ALTER TABLE "cms"."documents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."facturation_prestations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."facturation" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."documents" CASCADE;
  DROP FUNCTION "cms"."garder_documents"();
  DROP TABLE "cms"."compteurs";
  DROP TABLE "cms"."facturation_prestations" CASCADE;
  DROP TABLE "cms"."facturation" CASCADE;
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_documents_fk";
  
  ALTER TABLE "cms"."echanges" ALTER COLUMN "sorte" SET DATA TYPE text;
  DROP TYPE "cms"."enum_echanges_sorte";
  CREATE TYPE "cms"."enum_echanges_sorte" AS ENUM('appel', 'message', 'email', 'rdv', 'note', 'demande', 'etape', 'opposition');
  ALTER TABLE "cms"."echanges" ALTER COLUMN "sorte" SET DATA TYPE "cms"."enum_echanges_sorte" USING "sorte"::"cms"."enum_echanges_sorte";
  DROP INDEX "cms"."payload_locked_documents_rels_documents_id_idx";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "documents_id";
  DROP TYPE "cms"."enum_documents_sorte";
  DROP TYPE "cms"."enum_documents_part";
  DROP TYPE "cms"."enum_documents_etat";
  DROP TYPE "cms"."enum_documents_moyen";
  DROP TYPE "cms"."enum_facturation_prestations_groupe";`)
}
