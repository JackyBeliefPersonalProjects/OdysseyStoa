import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`spotlights\` ADD \`_order\` text;`)
  await db.run(sql`CREATE INDEX \`spotlights__order_idx\` ON \`spotlights\` (\`_order\`);`)
  await db.run(sql`ALTER TABLE \`team_members\` ADD \`_order\` text;`)
  await db.run(sql`CREATE INDEX \`team_members__order_idx\` ON \`team_members\` (\`_order\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`spotlights__order_idx\`;`)
  await db.run(sql`ALTER TABLE \`spotlights\` DROP COLUMN \`_order\`;`)
  await db.run(sql`DROP INDEX \`team_members__order_idx\`;`)
  await db.run(sql`ALTER TABLE \`team_members\` DROP COLUMN \`_order\`;`)
}
