import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Any constant: serialises migrations when several API containers start together.
const LOCK_KEY = 727274;

/**
 * Applies the *.sql files of dir not applied yet, in name order, each in its
 * own transaction, and records them in schema_migrations.
 * @returns {Promise<string[]>} the files applied now
 */
export async function migrate(pool, dir) {
  const path = dir instanceof URL ? fileURLToPath(dir) : dir;
  const files = (await readdir(path)).filter((name) => name.endsWith('.sql')).sort();

  const client = await pool.connect();
  try {
    await client.query(`select pg_advisory_lock(${LOCK_KEY})`);
    try {
      await client.query(
        'create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())',
      );
      const { rows } = await client.query('select name from schema_migrations');
      const done = new Set(rows.map((row) => row.name));
      const applied = [];
      for (const name of files.filter((file) => !done.has(file))) {
        const sql = await readFile(join(path, name), 'utf8');
        await client.query('BEGIN');
        try {
          await client.query(sql);
          await client.query('insert into schema_migrations (name) values ($1)', [name]);
          await client.query('COMMIT');
        } catch (error) {
          await client.query('ROLLBACK');
          throw error;
        }
        applied.push(name);
      }
      return applied;
    } finally {
      await client.query(`select pg_advisory_unlock(${LOCK_KEY})`);
    }
  } finally {
    client.release();
  }
}
