// The "ci" channel against a real PostgreSQL (see speed_index.db.test.js): kept out of the
// public views and the retention purge, read through dash_ci.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { migrate } from '../src/migrate.js';
import { createStore } from '../src/store.js';

const url = process.env.TEST_DATABASE_URL;
const skip = url ? false : 'TEST_DATABASE_URL not set';
let pool;
let store;

const CI_MACHINE = {
  os: 'Linux',
  os_version: 'Ubuntu 22.04.5 LTS · template ci-test',
  arch: 'x86_64',
  cpu_model: 'CI test CPU',
  logical_cores: 8,
  ram_bytes: 17179869184,
};
const daysAgo = (days) => new Date(Date.now() - days * 86_400_000).toISOString();

before(async () => {
  if (skip) return;
  pool = new pg.Pool({ connectionString: url });
  await migrate(pool, new URL('../migrations', import.meta.url));
  store = createStore(pool);
  await pool.query(
    `delete from samples where operation like 'ci.%' or operation = 'citest.public'`,
  );
  await store.insertReport({
    app: { version: 'dev-1a2b3c4d5e6f', channel: 'ci' },
    machine: CI_MACHINE,
    samples: [
      // Three years old: a build first seen long ago, measured again in a new environment.
      {
        id: crypto.randomUUID(),
        operation: 'ci.large-mesh.export',
        at: daysAgo(1100),
        wall_ms: 62000,
        attributes: { step: 3 },
      },
      {
        id: crypto.randomUUID(),
        operation: 'ci.large-mesh.total',
        at: daysAgo(1100),
        wall_ms: 63200,
      },
    ],
  });
  await store.insertReport({
    app: { version: '0.3.0-rc.6', channel: 'ci' },
    machine: CI_MACHINE,
    samples: [
      {
        id: crypto.randomUUID(),
        operation: 'ci.large-mesh.export',
        at: daysAgo(2),
        wall_ms: 60000,
        attributes: { step: 3 },
      },
    ],
  });
  await store.insertReport({
    app: { version: '0.3.0', channel: 'release' },
    machine: { os: 'Linux', cpu_model: 'citest user CPU' },
    samples: [
      { id: crypto.randomUUID(), operation: 'citest.public', at: daysAgo(1100), wall_ms: 5 },
    ],
  });
});

after(async () => {
  if (skip) return;
  await pool.query(
    `delete from samples where operation like 'ci.%' or operation = 'citest.public'`,
  );
  await pool.end();
});

test('ci samples stay out of the public views', { skip }, async () => {
  for (const view of ['dash_samples', 'sample_builds'])
    assert.equal(
      (await pool.query(`select count(*)::int as n from ${view} where operation like 'ci.%'`))
        .rows[0].n,
      0,
      view,
    );
  const { rows } = await pool.query(
    `select build from dash_versions where app_version like 'dev-%'`,
  );
  assert.deepEqual(rows, []);
});

test('dash_ci: build kind, scenario, action, step, environment', { skip }, async () => {
  const { rows } = await pool.query(
    `select app_version, build, scenario, action, step, environment, wall_ms
     from dash_ci where environment like '%template ci-test%' order by at, action`,
  );
  assert.deepEqual(
    rows.map((r) => [r.app_version, r.build, r.scenario, r.action, r.step]),
    [
      ['dev-1a2b3c4d5e6f', 'dev', 'large-mesh', 'export', 3],
      ['dev-1a2b3c4d5e6f', 'dev', 'large-mesh', 'total', null],
      ['0.3.0-rc.6', 'rc', 'large-mesh', 'export', 3],
    ],
  );
  assert.equal(
    rows[0].environment,
    'Ubuntu 22.04.5 LTS · template ci-test · CI test CPU · 8 cores · 16 GiB',
  );
});

test('the retention purge keeps ci samples', { skip }, async () => {
  await store.purgeOlderThan(24);
  const count = async (where) =>
    (await pool.query(`select count(*)::int as n from samples where ${where}`)).rows[0].n;
  assert.equal(await count(`operation like 'ci.%'`), 3);
  assert.equal(await count(`operation = 'citest.public'`), 0);
});
