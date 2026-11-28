import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-sqlite'

/**
 * SQLite cannot add a foreign key with ALTER TABLE options, so the generated "branches" and
 * "team" migrations added `REFERENCES x(id)` columns WITHOUT `ON DELETE cascade` to these
 * relationship tables. Deleting a branch still used by a listing (or a team member with a
 * document lock) then failed, which also broke `odyssey seed --replace`. Rebuild the tables
 * with the cascade the rest of the schema (and Postgres) already has.
 */
const TABLES = ['listings_rels', '_listings_v_rels', 'payload_locked_documents_rels']
const BARE_REF = /REFERENCES\s+`?(\w+)`?\s*\(\s*`?id`?\s*\)(?!\s*ON)/g

type Row = { sql: string | null }

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const table of TABLES) {
    const create = (await db.all<Row>(sql`SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ${table}`))[0]?.sql
    if (!create || !BARE_REF.test(create)) continue
    BARE_REF.lastIndex = 0
    const indexes = (await db.all<Row>(sql`SELECT sql FROM sqlite_master WHERE type = 'index' AND tbl_name = ${table} AND sql IS NOT NULL`)).map((r) => r.sql as string)
    const tmp = `__new_${table}`
    const fixed = create
      .replace(BARE_REF, 'REFERENCES `$1`(`id`) ON UPDATE no action ON DELETE cascade')
      .replace(/^CREATE TABLE\s+[`"]?\w+[`"]?/, `CREATE TABLE \`${tmp}\``)
    await db.run(sql.raw(fixed))
    await db.run(sql.raw(`INSERT INTO \`${tmp}\` SELECT * FROM \`${table}\``))
    await db.run(sql.raw(`DROP TABLE \`${table}\``))
    await db.run(sql.raw(`ALTER TABLE \`${tmp}\` RENAME TO \`${table}\``))
    for (const index of indexes) await db.run(sql.raw(index))
  }
}

export async function down({ db: _db }: MigrateDownArgs): Promise<void> {
  // Nothing to undo: the cascade only fixes deletes that used to fail.
}
