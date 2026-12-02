import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { migrate } from '../src/migrate.js';

/** A pg.Pool stand-in that records every query and answers the migrations lookup. */
function fakePool({ applied = [], failOn } = {}) {
  const queries = [];
  const client = {
    async query(sql, params) {
      queries.push(params ? [sql, params] : sql);
      if (failOn && sql.includes(failOn)) throw new Error('syntax error');
      if (/select name from schema_migrations/i.test(sql))
        return { rows: applied.map((name) => ({ name })) };
      return { rows: [] };
    },
    release() {
      queries.push('RELEASE');
    },
  };
  return { queries, connect: async () => client };
}

function migrationsDir(files) {
  const dir = mkdtempSync(join(tmpdir(), 'migrations-'));
  for (const [name, sql] of Object.entries(files)) writeFileSync(join(dir, name), sql);
  return dir;
}

test('applies new migrations in order inside a transaction', async (t) => {
  const dir = migrationsDir({ '002_b.sql': 'create table b();', '001_a.sql': 'create table a();' });
  t.after(() => rmSync(dir, { recursive: true }));
  const pool = fakePool();
  assert.deepEqual(await migrate(pool, dir), ['001_a.sql', '002_b.sql']);
  const flat = pool.queries.map((q) => (Array.isArray(q) ? q[0] : q));
  const a = flat.indexOf('create table a();');
  const b = flat.indexOf('create table b();');
  assert.ok(a > 0 && b > a, 'a before b');
  assert.equal(flat[a - 1], 'BEGIN');
  assert.match(flat[a + 1], /insert into schema_migrations/i);
  assert.equal(flat[a + 2], 'COMMIT');
  assert.ok(flat.some((q) => /pg_advisory_lock/.test(q)));
  assert.ok(flat.some((q) => /pg_advisory_unlock/.test(q)));
  assert.equal(flat.at(-1), 'RELEASE');
});

test('skips applied migrations', async (t) => {
  const dir = migrationsDir({ '001_a.sql': 'create table a();', 'notes.txt': 'ignored' });
  t.after(() => rmSync(dir, { recursive: true }));
  const pool = fakePool({ applied: ['001_a.sql'] });
  assert.deepEqual(await migrate(pool, dir), []);
  assert.ok(!pool.queries.includes('create table a();'));
});

test('rolls back a failing migration and rethrows', async (t) => {
  const dir = migrationsDir({ '001_a.sql': 'create tabel a();' });
  t.after(() => rmSync(dir, { recursive: true }));
  const pool = fakePool({ failOn: 'tabel' });
  await assert.rejects(migrate(pool, dir), /syntax error/);
  assert.ok(pool.queries.includes('ROLLBACK'));
  assert.ok(!pool.queries.includes('COMMIT'));
  assert.equal(pool.queries.at(-1), 'RELEASE');
});

test('the shipped migrations are found', async () => {
  const pool = fakePool();
  const applied = await migrate(pool, new URL('../migrations', import.meta.url));
  assert.ok(applied.includes('001_init.sql'));
});
