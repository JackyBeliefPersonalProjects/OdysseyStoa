import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_listing_types_fields_type" ADD VALUE 'pairs';
  ALTER TABLE "listings" ADD COLUMN "coming_soon" boolean DEFAULT false;
  ALTER TABLE "_listings_v" ADD COLUMN "version_coming_soon" boolean DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "listing_types_fields" ALTER COLUMN "type" SET DATA TYPE text;
  ALTER TABLE "listing_types_fields" ALTER COLUMN "type" SET DEFAULT 'text'::text;
  DROP TYPE "public"."enum_listing_types_fields_type";
  CREATE TYPE "public"."enum_listing_types_fields_type" AS ENUM('text', 'textarea', 'number', 'boolean', 'select', 'multiSelect', 'url', 'email', 'date');
  ALTER TABLE "listing_types_fields" ALTER COLUMN "type" SET DEFAULT 'text'::"public"."enum_listing_types_fields_type";
  ALTER TABLE "listing_types_fields" ALTER COLUMN "type" SET DATA TYPE "public"."enum_listing_types_fields_type" USING "type"::"public"."enum_listing_types_fields_type";
  ALTER TABLE "listings" DROP COLUMN "coming_soon";
  ALTER TABLE "_listings_v" DROP COLUMN "version_coming_soon";`)
}
