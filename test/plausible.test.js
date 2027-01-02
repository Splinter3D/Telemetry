import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plausibleSamples } from '../src/plausible.js';
import { ReportSchema } from '../src/schema.js';
import { validReport, withSample } from './fixtures.js';

const kept = (report, options = {}) =>
  plausibleSamples(ReportSchema.parse(report), { now: Date.now(), ...options }).length;

test('a sample as the app sends it is kept', () => {
  assert.equal(kept(validReport()), 1);
});

test("the viewer's samples are kept", () => {
  for (const operation of [
    'viewer.display',
    'viewer.display.prepare',
    'viewer.pick_index',
    'model.shown',
  ])
    assert.equal(kept(withSample(validReport(), { operation })), 1, operation);
});

test('the samples of splitting, editing, printing and the workshop are kept', () => {
  for (const operation of [
    'model.edit',
    'model.edit.large',
    'model.export.parts',
    'model.export_print',
    'model.guide',
    'model.paint',
    'model.scale',
    'model.section',
    'model.section.large',
    'model.slice',
    'model.strain',
    'model.union',
    'model.union.large',
    'viewer.bounds',
    'viewer.footprint',
    'viewer.workshop',
  ])
    assert.equal(kept(withSample(validReport(), { operation })), 1, operation);
});

const implausible = {
  'an operation the app does not measure': { operation: 'made.up' },
  'a time more than a day ahead': { at: new Date(Date.now() + 2 * 86_400_000).toISOString() },
  'a time past the retention period': { at: '2020-01-01T00:00:00Z' },
  'a call longer than a day': { wall_ms: 86_400_001 },
  'more CPU time than the machine has': { wall_ms: 1000, cpu_ms: 1000 * 10 * 2 }, // 10 cores
  'more cores than the machine has': { cores: 11 },
  'a RAM change bigger than 1 TiB': { ram_delta_bytes: 2 ** 41 },
  'a UI freeze longer than the call': { wall_ms: 10, longest_frame_ms: 20 },
  'more faults than a call can take': { page_faults: 1e13 },
  'a negative size': { attributes: { triangles: -1 } },
};
for (const [name, fields] of Object.entries(implausible)) {
  test(`drops ${name}`, () => {
    assert.equal(kept(withSample(validReport(), fields)), 0);
  });
}

test('an implausible machine drops the whole report', () => {
  const report = validReport();
  report.machine.ram_bytes = 2 ** 50; // 1 PiB
  assert.equal(kept(report), 0);
  report.machine.ram_bytes = 34359738368;
  report.machine.logical_cores = 100_000;
  assert.equal(kept(report), 0);
});

test('release samples must come from a released version, when that list is set', () => {
  const report = validReport(); // 0.3.0-rc.3, release
  assert.equal(kept(report, { releasedVersions: ['0.3.0-rc.3', '0.2.0'] }), 1);
  assert.equal(kept(report, { releasedVersions: ['0.2.0'] }), 0);
  assert.equal(kept(report, { releasedVersions: [] }), 1); // not set: any version
  report.app.channel = 'dev';
  assert.equal(kept(report, { releasedVersions: ['0.2.0'] }), 1); // dev builds are any version
});
