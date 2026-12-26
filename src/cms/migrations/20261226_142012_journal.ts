import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_textes_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__textes_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum_a_propos_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__a_propos_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum_tarifs_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__tarifs_v_version_status" AS ENUM('draft', 'published');
  ALTER TYPE "cms"."enum_articles_categorie" ADD VALUE 'journal';
  ALTER TYPE "cms"."enum__articles_v_version_categorie" ADD VALUE 'journal';
  CREATE TABLE "cms"."articles_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  CREATE TABLE "cms"."_articles_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"images_id" integer
  );
  
  ALTER TABLE "cms"."textes_questions_liste" ALTER COLUMN "question" DROP NOT NULL;
  ALTER TABLE "cms"."textes_questions_liste" ALTER COLUMN "reponse" DROP NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_metier" DROP NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_suite" DROP NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_accueil" DROP NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_accroche" DROP NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "bertrand_titre" DROP NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "bertrand_texte" DROP NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "questions_titre" DROP NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "fin_titre" DROP NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "fin_texte" DROP NOT NULL;
  ALTER TABLE "cms"."_textes_v_version_questions_liste" ALTER COLUMN "question" DROP NOT NULL;
  ALTER TABLE "cms"."_textes_v_version_questions_liste" ALTER COLUMN "reponse" DROP NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_metier" DROP NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_suite" DROP NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_accueil" DROP NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_accroche" DROP NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_bertrand_titre" DROP NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_bertrand_texte" DROP NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_questions_titre" DROP NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_fin_titre" DROP NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_fin_texte" DROP NOT NULL;
  ALTER TABLE "cms"."a_propos_etapes" ALTER COLUMN "dates" DROP NOT NULL;
  ALTER TABLE "cms"."a_propos_etapes" ALTER COLUMN "titre" DROP NOT NULL;
  ALTER TABLE "cms"."a_propos_etapes" ALTER COLUMN "texte" DROP NOT NULL;
  ALTER TABLE "cms"."a_propos" ALTER COLUMN "intro" DROP NOT NULL;
  ALTER TABLE "cms"."a_propos" ALTER COLUMN "suite" DROP NOT NULL;
  ALTER TABLE "cms"."a_propos" ALTER COLUMN "outils" DROP NOT NULL;
  ALTER TABLE "cms"."_a_propos_v_version_etapes" ALTER COLUMN "dates" DROP NOT NULL;
  ALTER TABLE "cms"."_a_propos_v_version_etapes" ALTER COLUMN "titre" DROP NOT NULL;
  ALTER TABLE "cms"."_a_propos_v_version_etapes" ALTER COLUMN "texte" DROP NOT NULL;
  ALTER TABLE "cms"."_a_propos_v" ALTER COLUMN "version_intro" DROP NOT NULL;
  ALTER TABLE "cms"."_a_propos_v" ALTER COLUMN "version_suite" DROP NOT NULL;
  ALTER TABLE "cms"."_a_propos_v" ALTER COLUMN "version_outils" DROP NOT NULL;
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "nom" DROP NOT NULL;
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "prix" DROP NOT NULL;
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "pour" DROP NOT NULL;
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "nom" DROP NOT NULL;
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "prix" DROP NOT NULL;
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "pour" DROP NOT NULL;
  ALTER TABLE "cms"."tarifs" ALTER COLUMN "resume_options" DROP NOT NULL;
  ALTER TABLE "cms"."tarifs" ALTER COLUMN "a_part" DROP NOT NULL;
  ALTER TABLE "cms"."tarifs" ALTER COLUMN "tva" DROP NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "nom" DROP NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "prix" DROP NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "pour" DROP NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "nom" DROP NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "prix" DROP NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "pour" DROP NOT NULL;
  ALTER TABLE "cms"."_tarifs_v" ALTER COLUMN "version_resume_options" DROP NOT NULL;
  ALTER TABLE "cms"."_tarifs_v" ALTER COLUMN "version_a_part" DROP NOT NULL;
  ALTER TABLE "cms"."_tarifs_v" ALTER COLUMN "version_tva" DROP NOT NULL;
  ALTER TABLE "cms"."textes" ADD COLUMN "_status" "cms"."enum_textes_status" DEFAULT 'draft';
  ALTER TABLE "cms"."_textes_v" ADD COLUMN "version__status" "cms"."enum__textes_v_version_status" DEFAULT 'draft';
  ALTER TABLE "cms"."_textes_v" ADD COLUMN "latest" boolean;
  ALTER TABLE "cms"."a_propos" ADD COLUMN "_status" "cms"."enum_a_propos_status" DEFAULT 'draft';
  ALTER TABLE "cms"."_a_propos_v" ADD COLUMN "version__status" "cms"."enum__a_propos_v_version_status" DEFAULT 'draft';
  ALTER TABLE "cms"."_a_propos_v" ADD COLUMN "latest" boolean;
  ALTER TABLE "cms"."tarifs" ADD COLUMN "_status" "cms"."enum_tarifs_status" DEFAULT 'draft';
  ALTER TABLE "cms"."_tarifs_v" ADD COLUMN "version__status" "cms"."enum__tarifs_v_version_status" DEFAULT 'draft';
  ALTER TABLE "cms"."_tarifs_v" ADD COLUMN "latest" boolean;
  ALTER TABLE "cms"."articles_rels" ADD CONSTRAINT "articles_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."articles_rels" ADD CONSTRAINT "articles_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "cms"."images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_articles_v_rels" ADD CONSTRAINT "_articles_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_articles_v_rels" ADD CONSTRAINT "_articles_v_rels_images_fk" FOREIGN KEY ("images_id") REFERENCES "cms"."images"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "articles_rels_order_idx" ON "cms"."articles_rels" USING btree ("order");
  CREATE INDEX "articles_rels_parent_idx" ON "cms"."articles_rels" USING btree ("parent_id");
  CREATE INDEX "articles_rels_path_idx" ON "cms"."articles_rels" USING btree ("path");
  CREATE INDEX "articles_rels_images_id_idx" ON "cms"."articles_rels" USING btree ("images_id");
  CREATE INDEX "_articles_v_rels_order_idx" ON "cms"."_articles_v_rels" USING btree ("order");
  CREATE INDEX "_articles_v_rels_parent_idx" ON "cms"."_articles_v_rels" USING btree ("parent_id");
  CREATE INDEX "_articles_v_rels_path_idx" ON "cms"."_articles_v_rels" USING btree ("path");
  CREATE INDEX "_articles_v_rels_images_id_idx" ON "cms"."_articles_v_rels" USING btree ("images_id");
  CREATE INDEX "textes__status_idx" ON "cms"."textes" USING btree ("_status");
  CREATE INDEX "_textes_v_version_version__status_idx" ON "cms"."_textes_v" USING btree ("version__status");
  CREATE INDEX "_textes_v_latest_idx" ON "cms"."_textes_v" USING btree ("latest");
  CREATE INDEX "a_propos__status_idx" ON "cms"."a_propos" USING btree ("_status");
  CREATE INDEX "_a_propos_v_version_version__status_idx" ON "cms"."_a_propos_v" USING btree ("version__status");
  CREATE INDEX "_a_propos_v_latest_idx" ON "cms"."_a_propos_v" USING btree ("latest");
  CREATE INDEX "tarifs__status_idx" ON "cms"."tarifs" USING btree ("_status");
  CREATE INDEX "_tarifs_v_version_version__status_idx" ON "cms"."_tarifs_v" USING btree ("version__status");
  CREATE INDEX "_tarifs_v_latest_idx" ON "cms"."_tarifs_v" USING btree ("latest");`)
  // Ce qui était enregistré est déjà en ligne : sans ça, l'administration le montrerait comme un brouillon.
  for (const nom of ["textes", "a_propos", "tarifs"])
    await db.execute(sql.raw(`
      UPDATE "cms"."${nom}" SET "_status" = 'published';
      UPDATE "cms"."_${nom}_v" SET "version__status" = 'published', "latest" = ("id" = (SELECT max("id") FROM "cms"."_${nom}_v"));`))
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."articles_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_articles_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."articles_rels" CASCADE;
  DROP TABLE "cms"."_articles_v_rels" CASCADE;
  ALTER TABLE "cms"."articles" ALTER COLUMN "categorie" SET DATA TYPE text;
  DROP TYPE "cms"."enum_articles_categorie";
  CREATE TYPE "cms"."enum_articles_categorie" AS ENUM('web', 'ia', 'cosmos', 'tech');
  ALTER TABLE "cms"."articles" ALTER COLUMN "categorie" SET DATA TYPE "cms"."enum_articles_categorie" USING "categorie"::"cms"."enum_articles_categorie";
  ALTER TABLE "cms"."_articles_v" ALTER COLUMN "version_categorie" SET DATA TYPE text;
  DROP TYPE "cms"."enum__articles_v_version_categorie";
  CREATE TYPE "cms"."enum__articles_v_version_categorie" AS ENUM('web', 'ia', 'cosmos', 'tech');
  ALTER TABLE "cms"."_articles_v" ALTER COLUMN "version_categorie" SET DATA TYPE "cms"."enum__articles_v_version_categorie" USING "version_categorie"::"cms"."enum__articles_v_version_categorie";
  DROP INDEX "cms"."textes__status_idx";
  DROP INDEX "cms"."_textes_v_version_version__status_idx";
  DROP INDEX "cms"."_textes_v_latest_idx";
  DROP INDEX "cms"."a_propos__status_idx";
  DROP INDEX "cms"."_a_propos_v_version_version__status_idx";
  DROP INDEX "cms"."_a_propos_v_latest_idx";
  DROP INDEX "cms"."tarifs__status_idx";
  DROP INDEX "cms"."_tarifs_v_version_version__status_idx";
  DROP INDEX "cms"."_tarifs_v_latest_idx";
  ALTER TABLE "cms"."textes_questions_liste" ALTER COLUMN "question" SET NOT NULL;
  ALTER TABLE "cms"."textes_questions_liste" ALTER COLUMN "reponse" SET NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_metier" SET NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_suite" SET NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_accueil" SET NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "premier_ecran_accroche" SET NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "bertrand_titre" SET NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "bertrand_texte" SET NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "questions_titre" SET NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "fin_titre" SET NOT NULL;
  ALTER TABLE "cms"."textes" ALTER COLUMN "fin_texte" SET NOT NULL;
  ALTER TABLE "cms"."_textes_v_version_questions_liste" ALTER COLUMN "question" SET NOT NULL;
  ALTER TABLE "cms"."_textes_v_version_questions_liste" ALTER COLUMN "reponse" SET NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_metier" SET NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_suite" SET NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_accueil" SET NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_premier_ecran_accroche" SET NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_bertrand_titre" SET NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_bertrand_texte" SET NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_questions_titre" SET NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_fin_titre" SET NOT NULL;
  ALTER TABLE "cms"."_textes_v" ALTER COLUMN "version_fin_texte" SET NOT NULL;
  ALTER TABLE "cms"."a_propos_etapes" ALTER COLUMN "dates" SET NOT NULL;
  ALTER TABLE "cms"."a_propos_etapes" ALTER COLUMN "titre" SET NOT NULL;
  ALTER TABLE "cms"."a_propos_etapes" ALTER COLUMN "texte" SET NOT NULL;
  ALTER TABLE "cms"."a_propos" ALTER COLUMN "intro" SET NOT NULL;
  ALTER TABLE "cms"."a_propos" ALTER COLUMN "suite" SET NOT NULL;
  ALTER TABLE "cms"."a_propos" ALTER COLUMN "outils" SET NOT NULL;
  ALTER TABLE "cms"."_a_propos_v_version_etapes" ALTER COLUMN "dates" SET NOT NULL;
  ALTER TABLE "cms"."_a_propos_v_version_etapes" ALTER COLUMN "titre" SET NOT NULL;
  ALTER TABLE "cms"."_a_propos_v_version_etapes" ALTER COLUMN "texte" SET NOT NULL;
  ALTER TABLE "cms"."_a_propos_v" ALTER COLUMN "version_intro" SET NOT NULL;
  ALTER TABLE "cms"."_a_propos_v" ALTER COLUMN "version_suite" SET NOT NULL;
  ALTER TABLE "cms"."_a_propos_v" ALTER COLUMN "version_outils" SET NOT NULL;
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "nom" SET NOT NULL;
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "prix" SET NOT NULL;
  ALTER TABLE "cms"."tarifs_liste" ALTER COLUMN "pour" SET NOT NULL;
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "nom" SET NOT NULL;
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "prix" SET NOT NULL;
  ALTER TABLE "cms"."tarifs_options" ALTER COLUMN "pour" SET NOT NULL;
  ALTER TABLE "cms"."tarifs" ALTER COLUMN "resume_options" SET NOT NULL;
  ALTER TABLE "cms"."tarifs" ALTER COLUMN "a_part" SET NOT NULL;
  ALTER TABLE "cms"."tarifs" ALTER COLUMN "tva" SET NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "nom" SET NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "prix" SET NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_liste" ALTER COLUMN "pour" SET NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "nom" SET NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "prix" SET NOT NULL;
  ALTER TABLE "cms"."_tarifs_v_version_options" ALTER COLUMN "pour" SET NOT NULL;
  ALTER TABLE "cms"."_tarifs_v" ALTER COLUMN "version_resume_options" SET NOT NULL;
  ALTER TABLE "cms"."_tarifs_v" ALTER COLUMN "version_a_part" SET NOT NULL;
  ALTER TABLE "cms"."_tarifs_v" ALTER COLUMN "version_tva" SET NOT NULL;
  ALTER TABLE "cms"."textes" DROP COLUMN "_status";
  ALTER TABLE "cms"."_textes_v" DROP COLUMN "version__status";
  ALTER TABLE "cms"."_textes_v" DROP COLUMN "latest";
  ALTER TABLE "cms"."a_propos" DROP COLUMN "_status";
  ALTER TABLE "cms"."_a_propos_v" DROP COLUMN "version__status";
  ALTER TABLE "cms"."_a_propos_v" DROP COLUMN "latest";
  ALTER TABLE "cms"."tarifs" DROP COLUMN "_status";
  ALTER TABLE "cms"."_tarifs_v" DROP COLUMN "version__status";
  ALTER TABLE "cms"."_tarifs_v" DROP COLUMN "latest";
  DROP TYPE "cms"."enum_textes_status";
  DROP TYPE "cms"."enum__textes_v_version_status";
  DROP TYPE "cms"."enum_a_propos_status";
  DROP TYPE "cms"."enum__a_propos_v_version_status";
  DROP TYPE "cms"."enum_tarifs_status";
  DROP TYPE "cms"."enum__tarifs_v_version_status";`)
}
