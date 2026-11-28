import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_site_theme" ADD VALUE 'roastery';
  CREATE TABLE "pages_blocks_visit" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_visit_locales" (
  	"heading" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_visit" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_visit_locales" (
  	"heading" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "listings" ADD COLUMN "sold_out" boolean;
  ALTER TABLE "_listings_v" ADD COLUMN "version_sold_out" boolean;
  ALTER TABLE "site" ADD COLUMN "business_time_zone" varchar DEFAULT 'America/New_York';
  ALTER TABLE "pages_blocks_visit" ADD CONSTRAINT "pages_blocks_visit_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_visit_locales" ADD CONSTRAINT "pages_blocks_visit_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_visit"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_visit" ADD CONSTRAINT "_pages_v_blocks_visit_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_visit_locales" ADD CONSTRAINT "_pages_v_blocks_visit_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_visit"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_visit_order_idx" ON "pages_blocks_visit" USING btree ("_order");
  CREATE INDEX "pages_blocks_visit_parent_id_idx" ON "pages_blocks_visit" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_visit_path_idx" ON "pages_blocks_visit" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_visit_locales_locale_parent_id_unique" ON "pages_blocks_visit_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_visit_locales_parent_id_idx" ON "pages_blocks_visit_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_visit_order_idx" ON "_pages_v_blocks_visit" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_visit_parent_id_idx" ON "_pages_v_blocks_visit" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_visit_path_idx" ON "_pages_v_blocks_visit" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_visit_locales_locale_parent_id_unique" ON "_pages_v_blocks_visit_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_visit_locales_parent_id_idx" ON "_pages_v_blocks_visit_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_visit" CASCADE;
  DROP TABLE "pages_blocks_visit_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_visit" CASCADE;
  DROP TABLE "_pages_v_blocks_visit_locales" CASCADE;
  ALTER TABLE "site" ALTER COLUMN "theme" SET DATA TYPE text;
  ALTER TABLE "site" ALTER COLUMN "theme" SET DEFAULT 'classic'::text;
  DROP TYPE "public"."enum_site_theme";
  CREATE TYPE "public"."enum_site_theme" AS ENUM('classic', 'midnight');
  ALTER TABLE "site" ALTER COLUMN "theme" SET DEFAULT 'classic'::"public"."enum_site_theme";
  ALTER TABLE "site" ALTER COLUMN "theme" SET DATA TYPE "public"."enum_site_theme" USING "theme"::"public"."enum_site_theme";
  ALTER TABLE "listings" DROP COLUMN "sold_out";
  ALTER TABLE "_listings_v" DROP COLUMN "version_sold_out";
  ALTER TABLE "site" DROP COLUMN "business_time_zone";`)
}
