import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-sqlite'

/**
 * SQLite cannot add a foreign key with options through ALTER TABLE, so migrations that added a
 * reference column wrote a bare `REFERENCES media(id)`, without `ON DELETE set null`. The member
 * video (`listings.video_id` and its version column) is one: deleting a video that a member
 * still used failed, and so did replacing a site's content on import.
 *
 * Rebuild every table that still has such a bare reference, with the action the rest of the
 * schema (and Postgres) uses: `set null` for a reference column. Relationship tables were fixed
 * earlier (20261128_235500_rels_cascade).
 *
 * Rebuilding a table that others point to is only safe with foreign keys switched off, or
 * dropping the old copy would cascade into its children. The migration checks that the switch
 * took effect and that every row survived, and stops otherwise.
 */
const BARE_REF = /REFERENCES\s+[`"]?(\w+)[`"]?\s*\(\s*[`"]?id[`"]?\s*\)(?!\s*ON)/g

type Row = { name?: string; sql: string | null }

export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  const tables = (
    await db.all<Row>(sql`SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '%_rels'`)
  ).filter((t) => t.sql && new RegExp(BARE_REF.source).test(t.sql))
  if (!tables.length) return

  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  const state = (await db.all<{ foreign_keys: number }>(sql`PRAGMA foreign_keys;`))[0]?.foreign_keys
  if (state !== 0) {
    // Inside a transaction the switch is ignored. Leave the tables alone rather than risk a cascade.
    payload.logger.warn('[odysseystoa] could not switch foreign keys off; bare media references were left as they are')
    return
  }
  try {
    for (const { name, sql: create } of tables) {
      const table = name as string
      const count = async (t: string) => (await db.all<{ n: number }>(sql.raw(`SELECT count(*) AS n FROM \`${t}\``)))[0].n
      const before = await count(table)
      const indexes = (
        await db.all<Row>(sql`SELECT sql FROM sqlite_master WHERE type = 'index' AND tbl_name = ${table} AND sql IS NOT NULL`)
      ).map((r) => r.sql as string)
      const tmp = `__new_${table}`
      const fixed = (create as string)
        .replace(BARE_REF, 'REFERENCES `$1`(`id`) ON UPDATE no action ON DELETE set null')
        .replace(/^CREATE TABLE\s+[`"]?\w+[`"]?/, `CREATE TABLE \`${tmp}\``)
      await db.run(sql.raw(fixed))
      await db.run(sql.raw(`INSERT INTO \`${tmp}\` SELECT * FROM \`${table}\``))
      if ((await count(tmp)) !== before) throw new Error(`Row count changed while rebuilding ${table}`)
      await db.run(sql.raw(`DROP TABLE \`${table}\``))
      await db.run(sql.raw(`ALTER TABLE \`${tmp}\` RENAME TO \`${table}\``))
      for (const index of indexes) await db.run(sql.raw(index))
    }
  } finally {
    await db.run(sql`PRAGMA foreign_keys=ON;`)
  }
}

export async function down({ db: _db }: MigrateDownArgs): Promise<void> {
  // Nothing to undo: the action only fixes deletes that used to fail.
}
