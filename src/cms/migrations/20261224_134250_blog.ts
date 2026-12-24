import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_articles_format" AS ENUM('article', 'lien');
  CREATE TYPE "cms"."enum_articles_categorie" AS ENUM('web', 'ia', 'cosmos', 'tech');
  CREATE TYPE "cms"."enum_articles_lien_langue" AS ENUM('fr', 'en');
  CREATE TYPE "cms"."enum_articles_origine" AS ENUM('ecrit', 'assiste');
  CREATE TYPE "cms"."enum_articles_offre_liee" AS ENUM('sites-web', 'outils-sur-mesure');
  CREATE TYPE "cms"."enum_articles_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__articles_v_version_format" AS ENUM('article', 'lien');
  CREATE TYPE "cms"."enum__articles_v_version_categorie" AS ENUM('web', 'ia', 'cosmos', 'tech');
  CREATE TYPE "cms"."enum__articles_v_version_lien_langue" AS ENUM('fr', 'en');
  CREATE TYPE "cms"."enum__articles_v_version_origine" AS ENUM('ecrit', 'assiste');
  CREATE TYPE "cms"."enum__articles_v_version_offre_liee" AS ENUM('sites-web', 'outils-sur-mesure');
  CREATE TYPE "cms"."enum__articles_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "cms"."articles_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titre" varchar,
  	"adresse" varchar,
  	"consulte_le" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."articles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"format" "cms"."enum_articles_format" DEFAULT 'article',
  	"titre" varchar,
  	"chapo" varchar,
  	"categorie" "cms"."enum_articles_categorie",
  	"couverture_id" integer,
  	"corps" jsonb,
  	"lien_adresse" varchar,
  	"lien_site" varchar,
  	"lien_auteur" varchar,
  	"lien_langue" "cms"."enum_articles_lien_langue" DEFAULT 'fr',
  	"relu" boolean DEFAULT false,
  	"origine" "cms"."enum_articles_origine" DEFAULT 'ecrit',
  	"offre_liee" "cms"."enum_articles_offre_liee",
  	"publie_le" timestamp(3) with time zone,
  	"mis_a_jour_le" timestamp(3) with time zone,
  	"seo_titre" varchar,
  	"seo_description" varchar,
  	"slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_articles_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."_articles_v_version_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titre" varchar,
  	"adresse" varchar,
  	"consulte_le" timestamp(3) with time zone,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_articles_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_format" "cms"."enum__articles_v_version_format" DEFAULT 'article',
  	"version_titre" varchar,
  	"version_chapo" varchar,
  	"version_categorie" "cms"."enum__articles_v_version_categorie",
  	"version_couverture_id" integer,
  	"version_corps" jsonb,
  	"version_lien_adresse" varchar,
  	"version_lien_site" varchar,
  	"version_lien_auteur" varchar,
  	"version_lien_langue" "cms"."enum__articles_v_version_lien_langue" DEFAULT 'fr',
  	"version_relu" boolean DEFAULT false,
  	"version_origine" "cms"."enum__articles_v_version_origine" DEFAULT 'ecrit',
  	"version_offre_liee" "cms"."enum__articles_v_version_offre_liee",
  	"version_publie_le" timestamp(3) with time zone,
  	"version_mis_a_jour_le" timestamp(3) with time zone,
  	"version_seo_titre" varchar,
  	"version_seo_description" varchar,
  	"version_slug" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__articles_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "cms"."images" ADD COLUMN "credit" varchar;
  ALTER TABLE "cms"."images" ADD COLUMN "credit_lien" varchar;
  ALTER TABLE "cms"."images" ADD COLUMN "sizes_partage_url" varchar;
  ALTER TABLE "cms"."images" ADD COLUMN "sizes_partage_width" numeric;
  ALTER TABLE "cms"."images" ADD COLUMN "sizes_partage_height" numeric;
  ALTER TABLE "cms"."images" ADD COLUMN "sizes_partage_mime_type" varchar;
  ALTER TABLE "cms"."images" ADD COLUMN "sizes_partage_filesize" numeric;
  ALTER TABLE "cms"."images" ADD COLUMN "sizes_partage_filename" varchar;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "articles_id" integer;
  ALTER TABLE "cms"."articles_sources" ADD CONSTRAINT "articles_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."articles" ADD CONSTRAINT "articles_couverture_id_images_id_fk" FOREIGN KEY ("couverture_id") REFERENCES "cms"."images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_articles_v_version_sources" ADD CONSTRAINT "_articles_v_version_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_articles_v" ADD CONSTRAINT "_articles_v_parent_id_articles_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."articles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_articles_v" ADD CONSTRAINT "_articles_v_version_couverture_id_images_id_fk" FOREIGN KEY ("version_couverture_id") REFERENCES "cms"."images"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "articles_sources_order_idx" ON "cms"."articles_sources" USING btree ("_order");
  CREATE INDEX "articles_sources_parent_id_idx" ON "cms"."articles_sources" USING btree ("_parent_id");
  CREATE INDEX "articles_couverture_idx" ON "cms"."articles" USING btree ("couverture_id");
  CREATE INDEX "articles_publie_le_idx" ON "cms"."articles" USING btree ("publie_le");
  CREATE UNIQUE INDEX "articles_slug_idx" ON "cms"."articles" USING btree ("slug");
  CREATE INDEX "articles_updated_at_idx" ON "cms"."articles" USING btree ("updated_at");
  CREATE INDEX "articles_created_at_idx" ON "cms"."articles" USING btree ("created_at");
  CREATE INDEX "articles__status_idx" ON "cms"."articles" USING btree ("_status");
  CREATE INDEX "_articles_v_version_sources_order_idx" ON "cms"."_articles_v_version_sources" USING btree ("_order");
  CREATE INDEX "_articles_v_version_sources_parent_id_idx" ON "cms"."_articles_v_version_sources" USING btree ("_parent_id");
  CREATE INDEX "_articles_v_parent_idx" ON "cms"."_articles_v" USING btree ("parent_id");
  CREATE INDEX "_articles_v_version_version_couverture_idx" ON "cms"."_articles_v" USING btree ("version_couverture_id");
  CREATE INDEX "_articles_v_version_version_publie_le_idx" ON "cms"."_articles_v" USING btree ("version_publie_le");
  CREATE INDEX "_articles_v_version_version_slug_idx" ON "cms"."_articles_v" USING btree ("version_slug");
  CREATE INDEX "_articles_v_version_version_updated_at_idx" ON "cms"."_articles_v" USING btree ("version_updated_at");
  CREATE INDEX "_articles_v_version_version_created_at_idx" ON "cms"."_articles_v" USING btree ("version_created_at");
  CREATE INDEX "_articles_v_version_version__status_idx" ON "cms"."_articles_v" USING btree ("version__status");
  CREATE INDEX "_articles_v_created_at_idx" ON "cms"."_articles_v" USING btree ("created_at");
  CREATE INDEX "_articles_v_updated_at_idx" ON "cms"."_articles_v" USING btree ("updated_at");
  CREATE INDEX "_articles_v_latest_idx" ON "cms"."_articles_v" USING btree ("latest");
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "cms"."articles"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "images_sizes_partage_sizes_partage_filename_idx" ON "cms"."images" USING btree ("sizes_partage_filename");
  CREATE INDEX "payload_locked_documents_rels_articles_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("articles_id");`)
  // La sauvegarde du Drive lit avec son propre compte, absent en local et dans la CI.
  await db.execute(sql`
  DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sauvegarde') THEN
      GRANT SELECT ON "cms"."articles", "cms"."articles_sources" TO sauvegarde;
    END IF;
  END $$;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."articles_sources" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."articles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_articles_v_version_sources" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_articles_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."articles_sources" CASCADE;
  DROP TABLE "cms"."articles" CASCADE;
  DROP TABLE "cms"."_articles_v_version_sources" CASCADE;
  DROP TABLE "cms"."_articles_v" CASCADE;
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_articles_fk";
  
  DROP INDEX "cms"."images_sizes_partage_sizes_partage_filename_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_articles_id_idx";
  ALTER TABLE "cms"."images" DROP COLUMN "credit";
  ALTER TABLE "cms"."images" DROP COLUMN "credit_lien";
  ALTER TABLE "cms"."images" DROP COLUMN "sizes_partage_url";
  ALTER TABLE "cms"."images" DROP COLUMN "sizes_partage_width";
  ALTER TABLE "cms"."images" DROP COLUMN "sizes_partage_height";
  ALTER TABLE "cms"."images" DROP COLUMN "sizes_partage_mime_type";
  ALTER TABLE "cms"."images" DROP COLUMN "sizes_partage_filesize";
  ALTER TABLE "cms"."images" DROP COLUMN "sizes_partage_filename";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "articles_id";
  DROP TYPE "cms"."enum_articles_format";
  DROP TYPE "cms"."enum_articles_categorie";
  DROP TYPE "cms"."enum_articles_lien_langue";
  DROP TYPE "cms"."enum_articles_origine";
  DROP TYPE "cms"."enum_articles_offre_liee";
  DROP TYPE "cms"."enum_articles_status";
  DROP TYPE "cms"."enum__articles_v_version_format";
  DROP TYPE "cms"."enum__articles_v_version_categorie";
  DROP TYPE "cms"."enum__articles_v_version_lien_langue";
  DROP TYPE "cms"."enum__articles_v_version_origine";
  DROP TYPE "cms"."enum__articles_v_version_offre_liee";
  DROP TYPE "cms"."enum__articles_v_version_status";`)
}
