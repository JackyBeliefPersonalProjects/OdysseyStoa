import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_branches_business_opening_hours_days" AS ENUM('Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su');
  CREATE TYPE "public"."enum_branches_contact_channels_placements" AS ENUM('header', 'footer', 'listing');
  CREATE TYPE "public"."enum_branches_contact_channels_type" AS ENUM('whatsapp', 'telegram', 'wechat', 'line', 'kakaotalk', 'phone', 'sms', 'email', 'instagram', 'facebook', 'tiktok', 'xiaohongshu', 'youtube', 'x', 'maps', 'website');
  CREATE TYPE "public"."enum_branches_theme" AS ENUM('classic', 'midnight', 'roastery', 'harbour', 'cedar');
  ALTER TYPE "public"."enum_site_theme" ADD VALUE 'harbour';
  ALTER TYPE "public"."enum_site_theme" ADD VALUE 'cedar';
  CREATE TABLE "spotlights_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"branches_id" integer
  );
  
  CREATE TABLE "branches_business_opening_hours_days" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_branches_business_opening_hours_days",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "branches_business_opening_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"opens" varchar NOT NULL,
  	"closes" varchar NOT NULL
  );
  
  CREATE TABLE "branches_contact_channels_placements" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_branches_contact_channels_placements",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "branches_contact_channels" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"type" "enum_branches_contact_channels_type" NOT NULL,
  	"value" varchar NOT NULL,
  	"qr_code_id" integer
  );
  
  CREATE TABLE "branches_contact_channels_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "branches" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"active" boolean DEFAULT true,
  	"order" numeric DEFAULT 0,
  	"theme" "enum_branches_theme",
  	"hero_image_id" integer,
  	"business_street_address" varchar,
  	"business_locality" varchar DEFAULT 'New York',
  	"business_region" varchar DEFAULT 'NY',
  	"business_postal_code" varchar,
  	"business_country" varchar DEFAULT 'US',
  	"business_latitude" numeric,
  	"business_longitude" numeric,
  	"business_price_range" varchar,
  	"business_service_area" varchar,
  	"business_time_zone" varchar DEFAULT 'America/New_York',
  	"phone" varchar,
  	"email" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "branches_locales" (
  	"title" varchar NOT NULL,
  	"headline" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "listings_rels" ADD COLUMN "branches_id" integer;
  ALTER TABLE "_listings_v_rels" ADD COLUMN "branches_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "branches_id" integer;
  ALTER TABLE "spotlights_rels" ADD CONSTRAINT "spotlights_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."spotlights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "spotlights_rels" ADD CONSTRAINT "spotlights_rels_branches_fk" FOREIGN KEY ("branches_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "branches_business_opening_hours_days" ADD CONSTRAINT "branches_business_opening_hours_days_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."branches_business_opening_hours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "branches_business_opening_hours" ADD CONSTRAINT "branches_business_opening_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "branches_contact_channels_placements" ADD CONSTRAINT "branches_contact_channels_placements_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."branches_contact_channels"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "branches_contact_channels" ADD CONSTRAINT "branches_contact_channels_qr_code_id_media_id_fk" FOREIGN KEY ("qr_code_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "branches_contact_channels" ADD CONSTRAINT "branches_contact_channels_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "branches_contact_channels_locales" ADD CONSTRAINT "branches_contact_channels_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."branches_contact_channels"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "branches" ADD CONSTRAINT "branches_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "branches_locales" ADD CONSTRAINT "branches_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "spotlights_rels_order_idx" ON "spotlights_rels" USING btree ("order");
  CREATE INDEX "spotlights_rels_parent_idx" ON "spotlights_rels" USING btree ("parent_id");
  CREATE INDEX "spotlights_rels_path_idx" ON "spotlights_rels" USING btree ("path");
  CREATE INDEX "spotlights_rels_branches_id_idx" ON "spotlights_rels" USING btree ("branches_id");
  CREATE INDEX "branches_business_opening_hours_days_order_idx" ON "branches_business_opening_hours_days" USING btree ("order");
  CREATE INDEX "branches_business_opening_hours_days_parent_idx" ON "branches_business_opening_hours_days" USING btree ("parent_id");
  CREATE INDEX "branches_business_opening_hours_order_idx" ON "branches_business_opening_hours" USING btree ("_order");
  CREATE INDEX "branches_business_opening_hours_parent_id_idx" ON "branches_business_opening_hours" USING btree ("_parent_id");
  CREATE INDEX "branches_contact_channels_placements_order_idx" ON "branches_contact_channels_placements" USING btree ("order");
  CREATE INDEX "branches_contact_channels_placements_parent_idx" ON "branches_contact_channels_placements" USING btree ("parent_id");
  CREATE INDEX "branches_contact_channels_order_idx" ON "branches_contact_channels" USING btree ("_order");
  CREATE INDEX "branches_contact_channels_parent_id_idx" ON "branches_contact_channels" USING btree ("_parent_id");
  CREATE INDEX "branches_contact_channels_qr_code_idx" ON "branches_contact_channels" USING btree ("qr_code_id");
  CREATE UNIQUE INDEX "branches_contact_channels_locales_locale_parent_id_unique" ON "branches_contact_channels_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "branches_contact_channels_locales_parent_id_idx" ON "branches_contact_channels_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "branches_slug_idx" ON "branches" USING btree ("slug");
  CREATE INDEX "branches_hero_image_idx" ON "branches" USING btree ("hero_image_id");
  CREATE INDEX "branches_updated_at_idx" ON "branches" USING btree ("updated_at");
  CREATE INDEX "branches_created_at_idx" ON "branches" USING btree ("created_at");
  CREATE UNIQUE INDEX "branches_locales_locale_parent_id_unique" ON "branches_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "branches_locales_parent_id_idx" ON "branches_locales" USING btree ("_parent_id");
  ALTER TABLE "listings_rels" ADD CONSTRAINT "listings_rels_branches_fk" FOREIGN KEY ("branches_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_listings_v_rels" ADD CONSTRAINT "_listings_v_rels_branches_fk" FOREIGN KEY ("branches_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_branches_fk" FOREIGN KEY ("branches_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "listings_rels_branches_id_idx" ON "listings_rels" USING btree ("branches_id");
  CREATE INDEX "_listings_v_rels_branches_id_idx" ON "_listings_v_rels" USING btree ("branches_id");
  CREATE INDEX "payload_locked_documents_rels_branches_id_idx" ON "payload_locked_documents_rels" USING btree ("branches_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "spotlights_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "branches_business_opening_hours_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "branches_business_opening_hours" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "branches_contact_channels_placements" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "branches_contact_channels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "branches_contact_channels_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "branches" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "branches_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "spotlights_rels" CASCADE;
  DROP TABLE "branches_business_opening_hours_days" CASCADE;
  DROP TABLE "branches_business_opening_hours" CASCADE;
  DROP TABLE "branches_contact_channels_placements" CASCADE;
  DROP TABLE "branches_contact_channels" CASCADE;
  DROP TABLE "branches_contact_channels_locales" CASCADE;
  DROP TABLE "branches" CASCADE;
  DROP TABLE "branches_locales" CASCADE;
  ALTER TABLE "listings_rels" DROP CONSTRAINT "listings_rels_branches_fk";
  
  ALTER TABLE "_listings_v_rels" DROP CONSTRAINT "_listings_v_rels_branches_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_branches_fk";
  
  ALTER TABLE "site" ALTER COLUMN "theme" SET DATA TYPE text;
  ALTER TABLE "site" ALTER COLUMN "theme" SET DEFAULT 'classic'::text;
  DROP TYPE "public"."enum_site_theme";
  CREATE TYPE "public"."enum_site_theme" AS ENUM('classic', 'midnight', 'roastery');
  ALTER TABLE "site" ALTER COLUMN "theme" SET DEFAULT 'classic'::"public"."enum_site_theme";
  ALTER TABLE "site" ALTER COLUMN "theme" SET DATA TYPE "public"."enum_site_theme" USING "theme"::"public"."enum_site_theme";
  DROP INDEX "listings_rels_branches_id_idx";
  DROP INDEX "_listings_v_rels_branches_id_idx";
  DROP INDEX "payload_locked_documents_rels_branches_id_idx";
  ALTER TABLE "listings_rels" DROP COLUMN "branches_id";
  ALTER TABLE "_listings_v_rels" DROP COLUMN "branches_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "branches_id";
  DROP TYPE "public"."enum_branches_business_opening_hours_days";
  DROP TYPE "public"."enum_branches_contact_channels_placements";
  DROP TYPE "public"."enum_branches_contact_channels_type";
  DROP TYPE "public"."enum_branches_theme";`)
}
