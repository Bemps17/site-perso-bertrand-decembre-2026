import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE SCHEMA IF NOT EXISTS "cms";
   CREATE TYPE "cms"."enum_realisations_formats" AS ENUM('Site web', 'Appli à installer', 'Appli Android');
  CREATE TYPE "cms"."enum_realisations_type" AS ENUM('site', 'outil');
  CREATE TYPE "cms"."enum_realisations_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__realisations_v_version_formats" AS ENUM('Site web', 'Appli à installer', 'Appli Android');
  CREATE TYPE "cms"."enum__realisations_v_version_type" AS ENUM('site', 'outil');
  CREATE TYPE "cms"."enum__realisations_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum_tarifs_liste_pour" AS ENUM('site', 'appli');
  CREATE TYPE "cms"."enum_tarifs_options_pour" AS ENUM('site', 'appli');
  CREATE TYPE "cms"."enum__tarifs_v_version_liste_pour" AS ENUM('site', 'appli');
  CREATE TYPE "cms"."enum__tarifs_v_version_options_pour" AS ENUM('site', 'appli');
  CREATE TABLE "cms"."realisations_formats" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "cms"."enum_realisations_formats",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "cms"."realisations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"nom" varchar,
  	"resume" varchar,
  	"pour_qui" varchar,
  	"probleme" varchar,
  	"reponse" varchar,
  	"vedette" boolean DEFAULT false,
  	"type" "cms"."enum_realisations_type" DEFAULT 'site',
  	"cadre" varchar DEFAULT 'Projet personnel',
  	"lien" varchar,
  	"slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_realisations_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."realisations_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  CREATE TABLE "cms"."_realisations_v_version_formats" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "cms"."enum__realisations_v_version_formats",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "cms"."_realisations_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_nom" varchar,
  	"version_resume" varchar,
  	"version_pour_qui" varchar,
  	"version_probleme" varchar,
  	"version_reponse" varchar,
  	"version_vedette" boolean DEFAULT false,
  	"version_type" "cms"."enum__realisations_v_version_type" DEFAULT 'site',
  	"version_cadre" varchar DEFAULT 'Projet personnel',
  	"version_lien" varchar,
  	"version_slug" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__realisations_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "cms"."_realisations_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  CREATE TABLE "cms"."images" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_vignette_url" varchar,
  	"sizes_vignette_width" numeric,
  	"sizes_vignette_height" numeric,
  	"sizes_vignette_mime_type" varchar,
  	"sizes_vignette_filesize" numeric,
  	"sizes_vignette_filename" varchar
  );
  
  CREATE TABLE "cms"."comptes_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "cms"."comptes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "cms"."payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"realisations_id" integer,
  	"images_id" integer,
  	"comptes_id" integer
  );
  
  CREATE TABLE "cms"."payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"comptes_id" integer
  );
  
  CREATE TABLE "cms"."payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."textes_questions_liste" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"reponse" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."textes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"premier_ecran_accueil" varchar NOT NULL,
  	"premier_ecran_metier" varchar NOT NULL,
  	"premier_ecran_accroche" varchar NOT NULL,
  	"premier_ecran_suite" varchar NOT NULL,
  	"bertrand_titre" varchar NOT NULL,
  	"bertrand_texte" varchar NOT NULL,
  	"questions_titre" varchar NOT NULL,
  	"fin_titre" varchar NOT NULL,
  	"fin_texte" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."_textes_v_version_questions_liste" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"reponse" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_textes_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_premier_ecran_accueil" varchar NOT NULL,
  	"version_premier_ecran_metier" varchar NOT NULL,
  	"version_premier_ecran_accroche" varchar NOT NULL,
  	"version_premier_ecran_suite" varchar NOT NULL,
  	"version_bertrand_titre" varchar NOT NULL,
  	"version_bertrand_texte" varchar NOT NULL,
  	"version_questions_titre" varchar NOT NULL,
  	"version_fin_titre" varchar NOT NULL,
  	"version_fin_texte" varchar NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."a_propos_etapes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"dates" varchar NOT NULL,
  	"titre" varchar NOT NULL,
  	"texte" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."a_propos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" varchar NOT NULL,
  	"suite" varchar NOT NULL,
  	"outils" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."_a_propos_v_version_etapes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"dates" varchar NOT NULL,
  	"titre" varchar NOT NULL,
  	"texte" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_a_propos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_intro" varchar NOT NULL,
  	"version_suite" varchar NOT NULL,
  	"version_outils" varchar NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."tarifs_liste" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"prix" varchar NOT NULL,
  	"pour" "cms"."enum_tarifs_liste_pour" DEFAULT 'site' NOT NULL
  );
  
  CREATE TABLE "cms"."tarifs_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"prix" varchar NOT NULL,
  	"pour" "cms"."enum_tarifs_options_pour" DEFAULT 'site' NOT NULL
  );
  
  CREATE TABLE "cms"."tarifs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"resume_options" varchar NOT NULL,
  	"a_part" varchar NOT NULL,
  	"tva" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."_tarifs_v_version_liste" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"prix" varchar NOT NULL,
  	"pour" "cms"."enum__tarifs_v_version_liste_pour" DEFAULT 'site' NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_tarifs_v_version_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"prix" varchar NOT NULL,
  	"pour" "cms"."enum__tarifs_v_version_options_pour" DEFAULT 'site' NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_tarifs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_resume_options" varchar NOT NULL,
  	"version_a_part" varchar NOT NULL,
  	"version_tva" varchar NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "cms"."realisations_formats" ADD CONSTRAINT "realisations_formats_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."realisations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."realisations_rels" ADD CONSTRAINT "realisations_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."realisations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."realisations_rels" ADD CONSTRAINT "realisations_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "cms"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_realisations_v_version_formats" ADD CONSTRAINT "_realisations_v_version_formats_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_realisations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_realisations_v" ADD CONSTRAINT "_realisations_v_parent_id_realisations_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."realisations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_realisations_v_rels" ADD CONSTRAINT "_realisations_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_realisations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_realisations_v_rels" ADD CONSTRAINT "_realisations_v_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "cms"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."comptes_sessions" ADD CONSTRAINT "comptes_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."comptes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_realisations_fk" FOREIGN KEY ("realisations_id") REFERENCES "cms"."realisations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "cms"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_comptes_fk" FOREIGN KEY ("comptes_id") REFERENCES "cms"."comptes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_comptes_fk" FOREIGN KEY ("comptes_id") REFERENCES "cms"."comptes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."textes_questions_liste" ADD CONSTRAINT "textes_questions_liste_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."textes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_textes_v_version_questions_liste" ADD CONSTRAINT "_textes_v_version_questions_liste_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_textes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."a_propos_etapes" ADD CONSTRAINT "a_propos_etapes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."a_propos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_a_propos_v_version_etapes" ADD CONSTRAINT "_a_propos_v_version_etapes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_a_propos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."tarifs_liste" ADD CONSTRAINT "tarifs_liste_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."tarifs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."tarifs_options" ADD CONSTRAINT "tarifs_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."tarifs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_tarifs_v_version_liste" ADD CONSTRAINT "_tarifs_v_version_liste_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_tarifs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_tarifs_v_version_options" ADD CONSTRAINT "_tarifs_v_version_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_tarifs_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "realisations_formats_order_idx" ON "cms"."realisations_formats" USING btree ("order");
  CREATE INDEX "realisations_formats_parent_idx" ON "cms"."realisations_formats" USING btree ("parent_id");
  CREATE INDEX "realisations__order_idx" ON "cms"."realisations" USING btree ("_order");
  CREATE UNIQUE INDEX "realisations_slug_idx" ON "cms"."realisations" USING btree ("slug");
  CREATE INDEX "realisations_updated_at_idx" ON "cms"."realisations" USING btree ("updated_at");
  CREATE INDEX "realisations_created_at_idx" ON "cms"."realisations" USING btree ("created_at");
  CREATE INDEX "realisations__status_idx" ON "cms"."realisations" USING btree ("_status");
  CREATE INDEX "realisations_rels_order_idx" ON "cms"."realisations_rels" USING btree ("order");
  CREATE INDEX "realisations_rels_parent_idx" ON "cms"."realisations_rels" USING btree ("parent_id");
  CREATE INDEX "realisations_rels_path_idx" ON "cms"."realisations_rels" USING btree ("path");
  CREATE INDEX "realisations_rels_images_id_idx" ON "cms"."realisations_rels" USING btree ("images_id");
  CREATE INDEX "_realisations_v_version_formats_order_idx" ON "cms"."_realisations_v_version_formats" USING btree ("order");
  CREATE INDEX "_realisations_v_version_formats_parent_idx" ON "cms"."_realisations_v_version_formats" USING btree ("parent_id");
  CREATE INDEX "_realisations_v_parent_idx" ON "cms"."_realisations_v" USING btree ("parent_id");
  CREATE INDEX "_realisations_v_version_version__order_idx" ON "cms"."_realisations_v" USING btree ("version__order");
  CREATE INDEX "_realisations_v_version_version_slug_idx" ON "cms"."_realisations_v" USING btree ("version_slug");
  CREATE INDEX "_realisations_v_version_version_updated_at_idx" ON "cms"."_realisations_v" USING btree ("version_updated_at");
  CREATE INDEX "_realisations_v_version_version_created_at_idx" ON "cms"."_realisations_v" USING btree ("version_created_at");
  CREATE INDEX "_realisations_v_version_version__status_idx" ON "cms"."_realisations_v" USING btree ("version__status");
  CREATE INDEX "_realisations_v_created_at_idx" ON "cms"."_realisations_v" USING btree ("created_at");
  CREATE INDEX "_realisations_v_updated_at_idx" ON "cms"."_realisations_v" USING btree ("updated_at");
  CREATE INDEX "_realisations_v_latest_idx" ON "cms"."_realisations_v" USING btree ("latest");
  CREATE INDEX "_realisations_v_rels_order_idx" ON "cms"."_realisations_v_rels" USING btree ("order");
  CREATE INDEX "_realisations_v_rels_parent_idx" ON "cms"."_realisations_v_rels" USING btree ("parent_id");
  CREATE INDEX "_realisations_v_rels_path_idx" ON "cms"."_realisations_v_rels" USING btree ("path");
  CREATE INDEX "_realisations_v_rels_images_id_idx" ON "cms"."_realisations_v_rels" USING btree ("images_id");
  CREATE INDEX "images_updated_at_idx" ON "cms"."images" USING btree ("updated_at");
  CREATE INDEX "images_created_at_idx" ON "cms"."images" USING btree ("created_at");
  CREATE UNIQUE INDEX "images_filename_idx" ON "cms"."images" USING btree ("filename");
  CREATE INDEX "images_sizes_vignette_sizes_vignette_filename_idx" ON "cms"."images" USING btree ("sizes_vignette_filename");
  CREATE INDEX "comptes_sessions_order_idx" ON "cms"."comptes_sessions" USING btree ("_order");
  CREATE INDEX "comptes_sessions_parent_id_idx" ON "cms"."comptes_sessions" USING btree ("_parent_id");
  CREATE INDEX "comptes_updated_at_idx" ON "cms"."comptes" USING btree ("updated_at");
  CREATE INDEX "comptes_created_at_idx" ON "cms"."comptes" USING btree ("created_at");
  CREATE UNIQUE INDEX "comptes_email_idx" ON "cms"."comptes" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "cms"."payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "cms"."payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "cms"."payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "cms"."payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "cms"."payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "cms"."payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "cms"."payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_realisations_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("realisations_id");
  CREATE INDEX "payload_locked_documents_rels_images_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("images_id");
  CREATE INDEX "payload_locked_documents_rels_comptes_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("comptes_id");
  CREATE INDEX "payload_preferences_key_idx" ON "cms"."payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "cms"."payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "cms"."payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "cms"."payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "cms"."payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "cms"."payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_comptes_id_idx" ON "cms"."payload_preferences_rels" USING btree ("comptes_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "cms"."payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "cms"."payload_migrations" USING btree ("created_at");
  CREATE INDEX "textes_questions_liste_order_idx" ON "cms"."textes_questions_liste" USING btree ("_order");
  CREATE INDEX "textes_questions_liste_parent_id_idx" ON "cms"."textes_questions_liste" USING btree ("_parent_id");
  CREATE INDEX "_textes_v_version_questions_liste_order_idx" ON "cms"."_textes_v_version_questions_liste" USING btree ("_order");
  CREATE INDEX "_textes_v_version_questions_liste_parent_id_idx" ON "cms"."_textes_v_version_questions_liste" USING btree ("_parent_id");
  CREATE INDEX "_textes_v_created_at_idx" ON "cms"."_textes_v" USING btree ("created_at");
  CREATE INDEX "_textes_v_updated_at_idx" ON "cms"."_textes_v" USING btree ("updated_at");
  CREATE INDEX "a_propos_etapes_order_idx" ON "cms"."a_propos_etapes" USING btree ("_order");
  CREATE INDEX "a_propos_etapes_parent_id_idx" ON "cms"."a_propos_etapes" USING btree ("_parent_id");
  CREATE INDEX "_a_propos_v_version_etapes_order_idx" ON "cms"."_a_propos_v_version_etapes" USING btree ("_order");
  CREATE INDEX "_a_propos_v_version_etapes_parent_id_idx" ON "cms"."_a_propos_v_version_etapes" USING btree ("_parent_id");
  CREATE INDEX "_a_propos_v_created_at_idx" ON "cms"."_a_propos_v" USING btree ("created_at");
  CREATE INDEX "_a_propos_v_updated_at_idx" ON "cms"."_a_propos_v" USING btree ("updated_at");
  CREATE INDEX "tarifs_liste_order_idx" ON "cms"."tarifs_liste" USING btree ("_order");
  CREATE INDEX "tarifs_liste_parent_id_idx" ON "cms"."tarifs_liste" USING btree ("_parent_id");
  CREATE INDEX "tarifs_options_order_idx" ON "cms"."tarifs_options" USING btree ("_order");
  CREATE INDEX "tarifs_options_parent_id_idx" ON "cms"."tarifs_options" USING btree ("_parent_id");
  CREATE INDEX "_tarifs_v_version_liste_order_idx" ON "cms"."_tarifs_v_version_liste" USING btree ("_order");
  CREATE INDEX "_tarifs_v_version_liste_parent_id_idx" ON "cms"."_tarifs_v_version_liste" USING btree ("_parent_id");
  CREATE INDEX "_tarifs_v_version_options_order_idx" ON "cms"."_tarifs_v_version_options" USING btree ("_order");
  CREATE INDEX "_tarifs_v_version_options_parent_id_idx" ON "cms"."_tarifs_v_version_options" USING btree ("_parent_id");
  CREATE INDEX "_tarifs_v_created_at_idx" ON "cms"."_tarifs_v" USING btree ("created_at");
  CREATE INDEX "_tarifs_v_updated_at_idx" ON "cms"."_tarifs_v" USING btree ("updated_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "cms"."realisations_formats" CASCADE;
  DROP TABLE "cms"."realisations" CASCADE;
  DROP TABLE "cms"."realisations_rels" CASCADE;
  DROP TABLE "cms"."_realisations_v_version_formats" CASCADE;
  DROP TABLE "cms"."_realisations_v" CASCADE;
  DROP TABLE "cms"."_realisations_v_rels" CASCADE;
  DROP TABLE "cms"."images" CASCADE;
  DROP TABLE "cms"."comptes_sessions" CASCADE;
  DROP TABLE "cms"."comptes" CASCADE;
  DROP TABLE "cms"."payload_kv" CASCADE;
  DROP TABLE "cms"."payload_locked_documents" CASCADE;
  DROP TABLE "cms"."payload_locked_documents_rels" CASCADE;
  DROP TABLE "cms"."payload_preferences" CASCADE;
  DROP TABLE "cms"."payload_preferences_rels" CASCADE;
  DROP TABLE "cms"."payload_migrations" CASCADE;
  DROP TABLE "cms"."textes_questions_liste" CASCADE;
  DROP TABLE "cms"."textes" CASCADE;
  DROP TABLE "cms"."_textes_v_version_questions_liste" CASCADE;
  DROP TABLE "cms"."_textes_v" CASCADE;
  DROP TABLE "cms"."a_propos_etapes" CASCADE;
  DROP TABLE "cms"."a_propos" CASCADE;
  DROP TABLE "cms"."_a_propos_v_version_etapes" CASCADE;
  DROP TABLE "cms"."_a_propos_v" CASCADE;
  DROP TABLE "cms"."tarifs_liste" CASCADE;
  DROP TABLE "cms"."tarifs_options" CASCADE;
  DROP TABLE "cms"."tarifs" CASCADE;
  DROP TABLE "cms"."_tarifs_v_version_liste" CASCADE;
  DROP TABLE "cms"."_tarifs_v_version_options" CASCADE;
  DROP TABLE "cms"."_tarifs_v" CASCADE;
  DROP TYPE "cms"."enum_realisations_formats";
  DROP TYPE "cms"."enum_realisations_type";
  DROP TYPE "cms"."enum_realisations_status";
  DROP TYPE "cms"."enum__realisations_v_version_formats";
  DROP TYPE "cms"."enum__realisations_v_version_type";
  DROP TYPE "cms"."enum__realisations_v_version_status";
  DROP TYPE "cms"."enum_tarifs_liste_pour";
  DROP TYPE "cms"."enum_tarifs_options_pour";
  DROP TYPE "cms"."enum__tarifs_v_version_liste_pour";
  DROP TYPE "cms"."enum__tarifs_v_version_options_pour";`)
}
