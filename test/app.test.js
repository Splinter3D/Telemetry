import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { fakeStore, validReport, withSample } from './fixtures.js';

const post = (app, body) => request(app).post('/v1/reports').send(body);

test('valid report is accepted', async () => {
  const store = fakeStore();
  const res = await post(createApp({ store }), validReport());
  assert.equal(res.status, 202);
  assert.equal(store.reports.length, 1);
  assert.equal(store.reports[0].samples.length, 1);
});

test('absent metrics are stored as NULL', async () => {
  const store = fakeStore();
  const report = validReport();
  report.samples = [
    {
      id: '0e7a9d3c-1f2b-4c5d-8e6f-7a8b9c0d1e2f',
      operation: 'model.export',
      at: report.samples[0].at,
      wall_ms: 3,
    },
  ];
  const res = await post(createApp({ store }), report);
  assert.equal(res.status, 202);
  assert.equal(store.reports[0].samples[0].cpu_ms, undefined);
});

const invalid = {
  'schema 2': (r) => (r.schema = 2),
  'an install_id (telemetry is anonymous)': (r) =>
    (r.install_id = '8c0c6c1e-3b9e-4c55-9d7c-2f4a8f7e1b2a'),
  'unknown channel': (r) => (r.app.channel = 'beta'),
  'bad version': (r) => (r.app.version = '1.0 <script>'),
  'operation with spaces': (r) => (r.samples[0].operation = 'A b'),
  'operation of 65 chars': (r) => (r.samples[0].operation = 'a'.repeat(65)),
  'negative wall_ms': (r) => (r.samples[0].wall_ms = -1),
  'string wall_ms': (r) => (r.samples[0].wall_ms = 'NaN'),
  'fractional page_faults': (r) => (r.samples[0].page_faults = 1.5),
  'bad timestamp': (r) => (r.samples[0].at = 'yesterday'),
  '17 attributes': (r) =>
    (r.samples[0].attributes = Object.fromEntries(
      Array.from({ length: 17 }, (_, i) => [`k${i}`, i]),
    )),
  'bad attribute key': (r) => (r.samples[0].attributes = { 'Bad Key': 1 }),
  'long machine string': (r) => (r.machine.cpu_model = 'x'.repeat(129)),
  '0 samples': (r) => (r.samples = []),
  '501 samples': (r) => (r.samples = Array.from({ length: 501 }, () => r.samples[0])),
  'unknown top-level key': (r) => (r.ip = '1.2.3.4'),
  'unknown sample key': (r) => (r.samples[0].path = '/home/me/model.stl'),
};

for (const [name, mutate] of Object.entries(invalid)) {
  test(`rejects ${name}`, async () => {
    const store = fakeStore();
    const report = validReport();
    mutate(report);
    const res = await post(createApp({ store }), report);
    assert.equal(res.status, 400);
    assert.deepEqual(res.body, { error: 'invalid report' });
    assert.equal(store.reports.length, 0);
  });
}

test('malformed JSON is rejected', async () => {
  const res = await request(createApp({ store: fakeStore() }))
    .post('/v1/reports')
    .set('content-type', 'application/json')
    .send('{"schema":');
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: 'invalid report' });
});

test('body over 1 MiB is rejected', async () => {
  const report = validReport();
  report.padding = 'x'.repeat(1024 * 1024 + 1);
  const res = await post(createApp({ store: fakeStore() }), report);
  assert.equal(res.status, 413);
});

test('non-JSON content type is rejected', async () => {
  const res = await request(createApp({ store: fakeStore() }))
    .post('/v1/reports')
    .set('content-type', 'text/plain')
    .send('hello');
  assert.equal(res.status, 415);
});

test('store failure answers 503', async () => {
  const res = await post(createApp({ store: fakeStore({ fail: true }) }), validReport());
  assert.equal(res.status, 503);
  assert.deepEqual(res.body, { error: 'unavailable' });
});

test('rate limit answers 429', async () => {
  const app = createApp({ store: fakeStore(), rateLimit: { windowMs: 60_000, limit: 2 } });
  assert.equal((await post(app, validReport())).status, 202);
  assert.equal((await post(app, validReport())).status, 202);
  assert.equal((await post(app, validReport())).status, 429);
});

test('healthz reports the database state', async () => {
  const ok = await request(createApp({ store: fakeStore() })).get('/healthz');
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body, { status: 'ok' });
  const down = await request(createApp({ store: fakeStore({ pingFails: true }) })).get('/healthz');
  assert.equal(down.status, 503);
});

test('unknown routes answer 404 JSON', async () => {
  const res = await request(createApp({ store: fakeStore() })).get('/nope');
  assert.equal(res.status, 404);
});

test('no IP in logs', async (t) => {
  const lines = [];
  const capture = (...args) => lines.push(args.join(' '));
  t.mock.method(console, 'log', capture);
  t.mock.method(console, 'error', capture);
  t.mock.method(console, 'warn', capture);
  const bad = validReport();
  bad.schema = 2;
  await post(createApp({ store: fakeStore() }), bad);
  await post(createApp({ store: fakeStore({ fail: true }) }), validReport());
  assert.ok(lines.length > 0, 'requests are logged');
  for (const line of lines) {
    assert.ok(!line.includes('127.0.0.1') && !line.includes('::1'), `IP leaked: ${line}`);
  }
});

test('implausible samples are dropped, the rest of the report is stored', async () => {
  const store = fakeStore();
  const report = validReport();
  report.samples.push({
    ...report.samples[0],
    id: '0e7a9d3c-1f2b-4c5d-8e6f-7a8b9c0d1e2f',
    wall_ms: 1e12,
  });
  const res = await post(createApp({ store }), report);
  assert.equal(res.status, 202);
  assert.deepEqual(res.body, { accepted: 1, dropped: 1 });
  assert.deepEqual(
    store.reports[0].samples.map((s) => s.id),
    [report.samples[0].id],
  );
});

test('a report with nothing plausible left stores nothing', async () => {
  const store = fakeStore();
  const res = await post(createApp({ store }), withSample(validReport(), { operation: 'made.up' }));
  assert.equal(res.status, 202);
  assert.deepEqual(res.body, { accepted: 0, dropped: 1 });
  assert.equal(store.reports.length, 0);
});

test('one address may send at most dailyLimit samples a day', async () => {
  // The start of today (UTC): the fixture's samples (an hour ago) are not "ahead" of it,
  // and the three posts below all fall on the same day for the limiter.
  let now = Math.floor(Date.now() / 86_400_000) * 86_400_000;
  const store = fakeStore();
  const app = createApp({ store, dailyLimit: { samples: 2, now: () => now } });
  const report = () => validReport();
  assert.equal((await post(app, report())).status, 202);
  assert.equal((await post(app, report())).status, 202);
  const over = await post(app, report());
  assert.equal(over.status, 429);
  assert.equal(store.reports.length, 2);

  now += 24 * 3_600_000; // the next day
  assert.equal((await post(app, report())).status, 202);
});

test('the daily count never holds the client address itself', async () => {
  const app = createApp({ store: fakeStore(), dailyLimit: { samples: 10 } });
  await post(app, validReport()).set('x-forwarded-for', '203.0.113.7');
  const keys = [...app.locals.dailyCounts.keys()];
  assert.equal(keys.length, 1);
  assert.doesNotMatch(keys[0], /203\.0\.113\.7/);
});
