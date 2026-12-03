// The speed_index() SQL function, against a real PostgreSQL. Skipped unless
// TEST_DATABASE_URL names an empty database it may migrate and fill, e.g.:
//   docker compose exec db createdb -U telemetry speedtest
//   TEST_DATABASE_URL=postgres://telemetry:...@db:5432/speedtest npm test
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { migrate } from '../src/migrate.js';

const url = process.env.TEST_DATABASE_URL;
const skip = url ? false : 'TEST_DATABASE_URL not set';
let pool;

// True speed of each version (cost of a call is proportional to 1 / speed).
const SPEED = { '0.1.0': 1, '0.2.0': 1.25, '0.3.0': 1.5, '0.4.0': 2, '0.5.0': 2.5, '0.6.0': 3 };
const DAYS_AGO = { '0.1.0': 50, '0.2.0': 40, '0.3.0': 30, '0.4.0': 20, '0.5.0': 10, '0.6.0': 5 };

// How slow each machine is, and which versions it ran. The bias a naive median falls for:
// the slow machine only ran old versions, the fast one only new ones; "mid" links them.
// "lone" ran 0.6.0 only, so nothing ties 0.6.0 to the rest.
const MACHINES = [
  { os: 'Linux', cpu: 'slow', factor: 4, versions: ['0.1.0', '0.2.0', '0.3.0'] },
  { os: 'Windows', cpu: 'mid', factor: 2, versions: ['0.1.0', '0.3.0', '0.5.0'] },
  { os: 'macOS', cpu: 'fast', factor: 1, versions: ['0.4.0', '0.5.0'] },
  { os: 'macOS', cpu: 'lone', factor: 1, versions: ['0.6.0'] },
];
// Each machine is relatively better or worse at each operation: absorbed per machine.
const OPERATIONS = [
  { name: 'model.import', scale: 300, sized: true },
  { name: 'model.export', scale: 50, sized: false },
];

async function speedIndex(oses = ['Linux', 'Windows', 'macOS']) {
  const { rows } = await pool.query(
    `select app_version, speed_index, configurations, comparable
     from speed_index($1, $2, $3, now() - interval '1 year', now() + interval '1 day')`,
    [['dev', 'rc', 'stable'], oses, OPERATIONS.map((op) => op.name)],
  );
  return Object.fromEntries(rows.map((row) => [row.app_version, row]));
}

before(async () => {
  if (skip) return;
  pool = new pg.Pool({ connectionString: url });
  await migrate(pool, new URL('../migrations', import.meta.url));
  await pool.query('truncate samples, machines restart identity cascade');
  for (const [m, machine] of MACHINES.entries()) {
    const { rows } = await pool.query(
      `insert into machines (os, cpu_model, logical_cores, ram_bytes) values ($1, $2, 8, 17179869184) returning id`,
      [machine.os, machine.cpu],
    );
    for (const version of machine.versions)
      for (const [o, op] of OPERATIONS.entries())
        for (let i = 0; i < 3; i++) {
          // Per-machine operation skew, and a little noise around the median.
          const skew = 1 + 0.3 * ((m + o) % 3);
          const cost = (op.scale * machine.factor * skew * [0.9, 1, 1.2][i]) / SPEED[version];
          const triangles = op.sized ? 2_000_000 : null;
          await pool.query(
            `insert into samples (sample_id, machine_id, app_version, channel, operation, at, wall_ms, attributes)
             values (gen_random_uuid(), $1, $2, 'release', $3,
                     date_trunc('hour', now() - make_interval(days => $4)), $5, $6)`,
            [
              rows[0].id,
              version,
              op.name,
              DAYS_AGO[version],
              op.sized ? (cost * triangles) / 1e6 : cost,
              triangles ? { triangles } : {},
            ],
          );
        }
  }
});

after(async () => pool?.end());

test(
  'the speed index recovers the true speed despite who ran which version',
  { skip },
  async () => {
    const index = await speedIndex();
    for (const version of ['0.1.0', '0.2.0', '0.3.0', '0.4.0', '0.5.0']) {
      assert.ok(index[version].comparable, `${version} is comparable`);
      const expected = 100 * SPEED[version];
      assert.ok(
        Math.abs(index[version].speed_index - expected) < expected * 1e-6,
        `${version}: ${index[version].speed_index} instead of ${expected}`,
      );
    }
  },
);

test('a version no machine ties to the others is not comparable', { skip }, async () => {
  const index = await speedIndex();
  assert.equal(index['0.6.0'].comparable, false);
  assert.equal(index['0.6.0'].speed_index, null);
});

test('each version says how many configurations ran it', { skip }, async () => {
  const index = await speedIndex();
  assert.equal(index['0.1.0'].configurations, 2);
  assert.equal(index['0.4.0'].configurations, 1);
});

test(
  'the OS filter can split the versions: the largest connected group is the reference',
  { skip },
  async () => {
    // Without "mid" (Windows), 0.1.0-0.3.0 (slow) and 0.4.0-0.5.0 (fast) share no machine.
    const index = await speedIndex(['Linux', 'macOS']);
    assert.ok(Math.abs(index['0.1.0'].speed_index - 100) < 1e-6);
    assert.ok(Math.abs(index['0.3.0'].speed_index - 150) < 1e-4);
    assert.equal(index['0.4.0'].comparable, false);
    assert.equal(index['0.5.0'].comparable, false);
  },
);
