import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`pages_blocks_visit\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_visit_order_idx\` ON \`pages_blocks_visit\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_visit_parent_id_idx\` ON \`pages_blocks_visit\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_visit_path_idx\` ON \`pages_blocks_visit\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`pages_blocks_visit_locales\` (
  	\`heading\` text,
  	\`note\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages_blocks_visit\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`pages_blocks_visit_locales_locale_parent_id_unique\` ON \`pages_blocks_visit_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_visit_locales_parent_id_idx\` ON \`pages_blocks_visit_locales\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_visit\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_visit_order_idx\` ON \`_pages_v_blocks_visit\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_visit_parent_id_idx\` ON \`_pages_v_blocks_visit\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_visit_path_idx\` ON \`_pages_v_blocks_visit\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_visit_locales\` (
  	\`heading\` text,
  	\`note\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v_blocks_visit\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_pages_v_blocks_visit_locales_locale_parent_id_unique\` ON \`_pages_v_blocks_visit_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_visit_locales_parent_id_idx\` ON \`_pages_v_blocks_visit_locales\` (\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`listings\` ADD \`sold_out\` integer;`)
  await db.run(sql`ALTER TABLE \`_listings_v\` ADD \`version_sold_out\` integer;`)
  await db.run(sql`ALTER TABLE \`site\` ADD \`business_time_zone\` text DEFAULT 'America/New_York';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`pages_blocks_visit\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_visit_locales\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_visit\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_visit_locales\`;`)
  await db.run(sql`ALTER TABLE \`listings\` DROP COLUMN \`sold_out\`;`)
  await db.run(sql`ALTER TABLE \`_listings_v\` DROP COLUMN \`version_sold_out\`;`)
  await db.run(sql`ALTER TABLE \`site\` DROP COLUMN \`business_time_zone\`;`)
}
