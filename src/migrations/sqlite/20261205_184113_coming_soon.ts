import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`listings\` ADD \`coming_soon\` integer DEFAULT false;`)
  await db.run(sql`ALTER TABLE \`_listings_v\` ADD \`version_coming_soon\` integer DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`listings\` DROP COLUMN \`coming_soon\`;`)
  await db.run(sql`ALTER TABLE \`_listings_v\` DROP COLUMN \`version_coming_soon\`;`)
}
