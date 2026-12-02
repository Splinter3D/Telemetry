import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ReportSchema } from '../src/schema.js';
import { validReport } from './fixtures.js';

test('valid report parses', () => {
  const parsed = ReportSchema.parse(validReport());
  assert.equal(parsed.samples.length, 1);
  assert.equal(parsed.samples[0].attributes.triangles, 120000);
});

test('absent metrics stay undefined', () => {
  const report = validReport();
  report.samples = [
    {
      id: '0e7a9d3c-1f2b-4c5d-8e6f-7a8b9c0d1e2f',
      operation: 'model.export',
      at: '2026-12-02T14:00:00Z',
      wall_ms: 3,
    },
  ];
  const parsed = ReportSchema.parse(report);
  assert.equal(parsed.samples[0].cpu_ms, undefined);
  assert.equal(parsed.samples[0].page_faults, undefined);
});

test('ram_delta_bytes may be negative', () => {
  const report = validReport();
  report.samples[0].ram_delta_bytes = -4096;
  assert.equal(ReportSchema.safeParse(report).success, true);
});

test('machine fields are optional', () => {
  const report = validReport();
  report.machine = { os: 'Windows' };
  assert.equal(ReportSchema.safeParse(report).success, true);
});

for (const version of ['x', '1..2', '1.0rc', '1.0', '01.2.3x', '1.2.3-']) {
  test(`version "${version}" is not semver and is rejected`, () => {
    const report = validReport();
    report.app.version = version;
    assert.equal(ReportSchema.safeParse(report).success, false);
  });
}

for (const version of ['0.3.0', '0.3.0-rc.3', '1.2.3+build.7', '10.20.30-alpha.1+sha.abc']) {
  test(`semver version "${version}" is accepted`, () => {
    const report = validReport();
    report.app.version = version;
    assert.equal(ReportSchema.safeParse(report).success, true);
  });
}

test('a sample without an id is rejected', () => {
  const report = validReport();
  delete report.samples[0].id;
  assert.equal(ReportSchema.safeParse(report).success, false);
});

test('a sample id must be a UUID', () => {
  const report = validReport();
  report.samples[0].id = 'not-a-uuid';
  assert.equal(ReportSchema.safeParse(report).success, false);
});

test('an install_id is refused: telemetry is anonymous', () => {
  const report = validReport();
  report.install_id = '8c0c6c1e-3b9e-4c55-9d7c-2f4a8f7e1b2a';
  assert.equal(ReportSchema.safeParse(report).success, false);
});
