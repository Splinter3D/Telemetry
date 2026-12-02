import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/store.js';
import { ReportSchema } from '../src/schema.js';
import { validReport } from './fixtures.js';

function fakePool() {
  const queries = [];
  const client = {
    async query(sql, params) {
      queries.push({ sql, params });
      if (/insert into machines/i.test(sql)) return { rows: [{ id: 7 }] };
      return { rows: [] };
    },
    release() {},
  };
  return { queries, connect: async () => client, query: client.query };
}

test('insertReport upserts the machine then inserts samples in one transaction', async () => {
  const pool = fakePool();
  const report = ReportSchema.parse(validReport());
  report.samples.push({
    id: '0e7a9d3c-1f2b-4c5d-8e6f-7a8b9c0d1e2f',
    operation: 'model.export',
    at: '2026-12-02T14:01:00Z',
    wall_ms: 3,
  });
  await createStore(pool).insertReport(report);
  const sqls = pool.queries.map((q) => q.sql);
  assert.equal(sqls[0], 'BEGIN');
  assert.match(sqls[1], /insert into machines/i);
  assert.deepEqual(pool.queries[1].params, ['macOS', '27.2', 'arm64', 'Apple M4', 10, 34359738368]);
  assert.match(sqls[2], /insert into samples/i);
  assert.equal(sqls.at(-1), 'COMMIT');
  const params = pool.queries[2].params;
  // second sample: absent metrics become NULL, attributes {}
  assert.equal(params.length % 2, 0);
  const perRow = params.length / 2;
  const second = params.slice(perRow);
  assert.equal(second[0], '0e7a9d3c-1f2b-4c5d-8e6f-7a8b9c0d1e2f');
  assert.equal(second[1], 7);
  assert.ok(second.includes(null));
  assert.ok(!second.includes(undefined));
  assert.equal(second.at(-1), '{}');
});

test('insertReport rolls back on failure', async () => {
  const pool = fakePool();
  const original = pool.connect;
  pool.connect = async () => {
    const client = await original();
    const query = client.query;
    client.query = async (sql, params) => {
      if (/insert into samples/i.test(sql)) throw new Error('boom');
      return query(sql, params);
    };
    return client;
  };
  await assert.rejects(createStore(pool).insertReport(ReportSchema.parse(validReport())), /boom/);
  assert.ok(pool.queries.some((q) => q.sql === 'ROLLBACK'));
});

test('insertReport stores each sample id and skips ids it already has', async () => {
  const pool = fakePool();
  const report = ReportSchema.parse(validReport());
  await createStore(pool).insertReport(report);
  const insert = pool.queries.find((q) => /insert into samples/i.test(q.sql));
  assert.match(insert.sql, /\(sample_id, /);
  assert.match(insert.sql, /on conflict \(sample_id\) do nothing/i);
  assert.equal(insert.params[0], report.samples[0].id);
});

test('insertReport stores times to the hour', async () => {
  const pool = fakePool();
  const report = ReportSchema.parse(validReport());
  report.samples[0].at = '2026-12-02T14:37:12.5+02:00';
  await createStore(pool).insertReport(report);
  const insert = pool.queries.find((q) => /insert into samples/i.test(q.sql));
  assert.ok(insert.params.includes('2026-12-02T12:00:00.000Z'));
  assert.ok(!insert.params.includes('2026-12-02T14:37:12.5+02:00'));
});

test('purgeOlderThan deletes old samples, then configurations left without any', async () => {
  const pool = fakePool();
  await createStore(pool).purgeOlderThan(24);
  const sqls = pool.queries.map((q) => q.sql);
  const samples = pool.queries.find((q) => /delete from samples/i.test(q.sql));
  assert.match(samples.sql, /at < now\(\) - make_interval\(months => \$1\)/i);
  assert.deepEqual(samples.params, [24]);
  assert.match(sqls.at(-1), /delete from machines .* not exists/is);
});
