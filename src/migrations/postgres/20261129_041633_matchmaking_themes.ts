import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_branches_theme" ADD VALUE 'velvet';
  ALTER TYPE "public"."enum_branches_theme" ADD VALUE 'candlelight';
  ALTER TYPE "public"."enum_site_theme" ADD VALUE 'velvet';
  ALTER TYPE "public"."enum_site_theme" ADD VALUE 'candlelight';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "branches" ALTER COLUMN "theme" SET DATA TYPE text;
  DROP TYPE "public"."enum_branches_theme";
  CREATE TYPE "public"."enum_branches_theme" AS ENUM('classic', 'midnight', 'roastery', 'harbour', 'cedar');
  ALTER TABLE "branches" ALTER COLUMN "theme" SET DATA TYPE "public"."enum_branches_theme" USING "theme"::"public"."enum_branches_theme";
  ALTER TABLE "site" ALTER COLUMN "theme" SET DATA TYPE text;
  ALTER TABLE "site" ALTER COLUMN "theme" SET DEFAULT 'classic'::text;
  DROP TYPE "public"."enum_site_theme";
  CREATE TYPE "public"."enum_site_theme" AS ENUM('classic', 'midnight', 'roastery', 'harbour', 'cedar');
  ALTER TABLE "site" ALTER COLUMN "theme" SET DEFAULT 'classic'::"public"."enum_site_theme";
  ALTER TABLE "site" ALTER COLUMN "theme" SET DATA TYPE "public"."enum_site_theme" USING "theme"::"public"."enum_site_theme";`)
}
