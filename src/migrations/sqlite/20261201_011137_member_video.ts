import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`listings\` ADD \`video_id\` integer REFERENCES media(id);`)
  await db.run(sql`CREATE INDEX \`listings_video_idx\` ON \`listings\` (\`video_id\`);`)
  await db.run(
    sql`ALTER TABLE \`_listings_v\` ADD \`version_video_id\` integer REFERENCES media(id);`,
  )
  await db.run(
    sql`CREATE INDEX \`_listings_v_version_version_video_idx\` ON \`_listings_v\` (\`version_video_id\`);`,
  )
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_listings\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`sold_out\` integer,
  	\`featured\` integer,
  	\`listing_type_id\` integer,
  	\`slug\` text,
  	\`cover_image_id\` integer,
  	\`attributes\` text,
  	\`contact_override_email\` text,
  	\`contact_override_phone\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`listing_type_id\`) REFERENCES \`listing_types\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(
    sql`INSERT INTO \`__new_listings\`("id", "sold_out", "featured", "listing_type_id", "slug", "cover_image_id", "attributes", "contact_override_email", "contact_override_phone", "updated_at", "created_at", "_status") SELECT "id", "sold_out", "featured", "listing_type_id", "slug", "cover_image_id", "attributes", "contact_override_email", "contact_override_phone", "updated_at", "created_at", "_status" FROM \`listings\`;`,
  )
  await db.run(sql`DROP TABLE \`listings\`;`)
  await db.run(sql`ALTER TABLE \`__new_listings\` RENAME TO \`listings\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(
    sql`CREATE INDEX \`listings_listing_type_idx\` ON \`listings\` (\`listing_type_id\`);`,
  )
  await db.run(sql`CREATE UNIQUE INDEX \`listings_slug_idx\` ON \`listings\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`listings_cover_image_idx\` ON \`listings\` (\`cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`listings_updated_at_idx\` ON \`listings\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`listings_created_at_idx\` ON \`listings\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`listings__status_idx\` ON \`listings\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`__new__listings_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_sold_out\` integer,
  	\`version_featured\` integer,
  	\`version_listing_type_id\` integer,
  	\`version_slug\` text,
  	\`version_cover_image_id\` integer,
  	\`version_attributes\` text,
  	\`version_contact_override_email\` text,
  	\`version_contact_override_phone\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`snapshot\` integer,
  	\`published_locale\` text,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`listings\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_listing_type_id\`) REFERENCES \`listing_types\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(
    sql`INSERT INTO \`__new__listings_v\`("id", "parent_id", "version_sold_out", "version_featured", "version_listing_type_id", "version_slug", "version_cover_image_id", "version_attributes", "version_contact_override_email", "version_contact_override_phone", "version_updated_at", "version_created_at", "version__status", "created_at", "updated_at", "snapshot", "published_locale", "latest") SELECT "id", "parent_id", "version_sold_out", "version_featured", "version_listing_type_id", "version_slug", "version_cover_image_id", "version_attributes", "version_contact_override_email", "version_contact_override_phone", "version_updated_at", "version_created_at", "version__status", "created_at", "updated_at", "snapshot", "published_locale", "latest" FROM \`_listings_v\`;`,
  )
  await db.run(sql`DROP TABLE \`_listings_v\`;`)
  await db.run(sql`ALTER TABLE \`__new__listings_v\` RENAME TO \`_listings_v\`;`)
  await db.run(sql`CREATE INDEX \`_listings_v_parent_idx\` ON \`_listings_v\` (\`parent_id\`);`)
  await db.run(
    sql`CREATE INDEX \`_listings_v_version_version_listing_type_idx\` ON \`_listings_v\` (\`version_listing_type_id\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`_listings_v_version_version_slug_idx\` ON \`_listings_v\` (\`version_slug\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`_listings_v_version_version_cover_image_idx\` ON \`_listings_v\` (\`version_cover_image_id\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`_listings_v_version_version_updated_at_idx\` ON \`_listings_v\` (\`version_updated_at\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`_listings_v_version_version_created_at_idx\` ON \`_listings_v\` (\`version_created_at\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`_listings_v_version_version__status_idx\` ON \`_listings_v\` (\`version__status\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`_listings_v_created_at_idx\` ON \`_listings_v\` (\`created_at\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`_listings_v_updated_at_idx\` ON \`_listings_v\` (\`updated_at\`);`,
  )
  await db.run(sql`CREATE INDEX \`_listings_v_snapshot_idx\` ON \`_listings_v\` (\`snapshot\`);`)
  await db.run(
    sql`CREATE INDEX \`_listings_v_published_locale_idx\` ON \`_listings_v\` (\`published_locale\`);`,
  )
  await db.run(sql`CREATE INDEX \`_listings_v_latest_idx\` ON \`_listings_v\` (\`latest\`);`)
}
