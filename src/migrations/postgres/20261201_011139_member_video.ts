import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "listings" ADD COLUMN "video_id" integer;
  ALTER TABLE "_listings_v" ADD COLUMN "version_video_id" integer;
  ALTER TABLE "listings" ADD CONSTRAINT "listings_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_listings_v" ADD CONSTRAINT "_listings_v_version_video_id_media_id_fk" FOREIGN KEY ("version_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "listings_video_idx" ON "listings" USING btree ("video_id");
  CREATE INDEX "_listings_v_version_version_video_idx" ON "_listings_v" USING btree ("version_video_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "listings" DROP CONSTRAINT "listings_video_id_media_id_fk";
  
  ALTER TABLE "_listings_v" DROP CONSTRAINT "_listings_v_version_video_id_media_id_fk";
  
  DROP INDEX "listings_video_idx";
  DROP INDEX "_listings_v_version_version_video_idx";
  ALTER TABLE "listings" DROP COLUMN "video_id";
  ALTER TABLE "_listings_v" DROP COLUMN "version_video_id";`)
}
