import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { fakeStore, validReport } from './fixtures.js';

const TOKEN = 't'.repeat(40);

/** A CI report: the benchmark VM, a dev head, an old sample time (when the build was seen). */
function ciReport(fields = {}) {
  const report = validReport({ hoursAgo: 24 * 400 });
  return {
    ...report,
    app: { version: 'dev-1a2b3c4d5e6f', channel: 'ci' },
    machine: {
      os: 'Linux',
      os_version: 'Ubuntu 22.04.5 LTS · template 2026-12-07.1',
      arch: 'x86_64',
      cpu_model: 'AMD Ryzen 9 7950X',
      logical_cores: 8,
      ram_bytes: 17179869184,
    },
    samples: [
      {
        id: '6c2f3a2e-9c4d-4e8f-a1b2-c3d4e5f6a7b8',
        operation: 'ci.large-mesh.export',
        at: report.samples[0].at,
        wall_ms: 62000,
        attributes: { step: 3, repetition: 0 },
      },
    ],
    ...fields,
  };
}

const post = (app, body, token = TOKEN) => {
  const req = request(app).post('/v1/ci/reports');
  if (token) req.set('authorization', `Bearer ${token}`);
  return req.send(body);
};

test('CI report with the token: stored in the ci channel, old times included', async () => {
  const store = fakeStore();
  const res = await post(createApp({ store, ciToken: TOKEN }), ciReport());
  assert.equal(res.status, 202);
  assert.deepEqual(res.body, { accepted: 1, dropped: 0 });
  assert.equal(store.reports[0].app.channel, 'ci');
  assert.equal(store.reports[0].samples[0].operation, 'ci.large-mesh.export');
});

test('releases and RCs keep their versions', async () => {
  for (const version of ['0.3.0', '0.3.0-rc.6']) {
    const store = fakeStore();
    const report = ciReport({ app: { version, channel: 'ci' } });
    assert.equal((await post(createApp({ store, ciToken: TOKEN }), report)).status, 202);
  }
});

test('without the right token: 401, nothing stored', async () => {
  for (const token of [null, 'wrong', `${TOKEN}x`, TOKEN.slice(1)]) {
    const store = fakeStore();
    const res = await post(createApp({ store, ciToken: TOKEN }), ciReport(), token);
    assert.equal(res.status, 401, String(token));
    assert.equal(store.reports.length, 0);
  }
});

test('no token configured: the endpoint does not exist', async () => {
  const res = await post(createApp({ store: fakeStore() }), ciReport());
  assert.equal(res.status, 404);
});

test('the public endpoint cannot write to the ci channel', async () => {
  const store = fakeStore();
  const app = createApp({ store, ciToken: TOKEN });
  const report = validReport();
  report.app.channel = 'ci';
  const res = await request(app)
    .post('/v1/reports')
    .set('authorization', `Bearer ${TOKEN}`)
    .send(report);
  assert.equal(res.status, 400);
  assert.equal(store.reports.length, 0);
});

test('the CI endpoint only takes the ci channel and valid versions', async () => {
  const app = createApp({ store: fakeStore(), ciToken: TOKEN });
  for (const app_ of [
    { version: '0.3.0', channel: 'release' },
    { version: 'dev-XYZ', channel: 'ci' },
    { version: 'dev-1a2b3c', channel: 'ci' }, // too short
    { version: '1.0 <script>', channel: 'ci' },
  ])
    assert.equal((await post(app, ciReport({ app: app_ }))).status, 400, JSON.stringify(app_));
  const extra = ciReport();
  extra.samples[0].path = '/home/someone';
  assert.equal((await post(app, extra)).status, 400);
});
