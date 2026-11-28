import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import path from 'path'
import type { DatabaseAdapterObj } from 'payload'
import { migrations as postgresMigrations } from '../migrations/postgres'
import { migrations as sqliteMigrations } from '../migrations/sqlite'

/**
 * SQLite by default (zero setup), Postgres when DATABASE_URL starts with postgres://.
 * Each dialect keeps its own migrations; they run automatically on production start.
 */
export const databaseAdapter = (srcDir: string): DatabaseAdapterObj => {
  const url = process.env.DATABASE_URL || 'file:./data/odysseystoa.db'

  if (/^postgres(ql)?:\/\//.test(url)) {
    return postgresAdapter({
      pool: { connectionString: url },
      migrationDir: path.resolve(srcDir, 'migrations/postgres'),
      prodMigrations: postgresMigrations,
    })
  }

  return sqliteAdapter({
    client: { url },
    migrationDir: path.resolve(srcDir, 'migrations/sqlite'),
    prodMigrations: sqliteMigrations,
  })
}
