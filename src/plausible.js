/**
 * Plausibility checks on reports that passed the schema. Nobody can prove a
 * report came from the real app (any key in the binary can be extracted), so
 * the server keeps only what the app could have measured: anything else is
 * dropped quietly, never refused, so a real app is never stuck retrying.
 */

/**
 * What the app measures: Dispatcher operation names (viewer.display.prepare:
 * a large mesh's display data, prepared off the UI thread; viewer.pick_index:
 * the click index, i.e. time until precise picking), plus the viewer's own
 * samples (viewer.display: the display step on the UI thread, whose
 * longest_frame_ms is how long the UI froze; model.shown: a new model's import
 * plus display, i.e. time to model shown). Add new ones here, or their samples
 * are dropped.
 */
export const KNOWN_OPERATIONS = new Set([
  'model.convert',
  'model.edit',
  'model.edit.large',
  'model.export',
  'model.export.parts',
  'model.export_print',
  'model.guide',
  'model.import',
  'model.import.large',
  'model.paint',
  'model.precision',
  'model.scale',
  'model.section',
  'model.section.large',
  'model.shown',
  'model.slice',
  'model.strain',
  'model.union',
  'model.union.large',
  'viewer.bounds',
  'viewer.display',
  'viewer.display.prepare',
  'viewer.footprint',
  'viewer.pick_index',
  'viewer.workshop',
]);

/** Samples older than this many months are deleted (see store.purgeOlderThan): none older is taken in. */
export const RETENTION_MONTHS = 24;

const DAY_MS = 86_400_000;
const TIB = 2 ** 40;
const MAX_COUNT = 1e12;
const MAX_SIZE = 1e13;

const inRange = (value, max, min = 0) => value === undefined || (value >= min && value <= max);

function plausibleMachine(machine) {
  return inRange(machine.logical_cores, 4096, 1) && inRange(machine.ram_bytes, 64 * TIB, 2 ** 28);
}

function plausibleSample(sample, { now, cores }) {
  const at = Date.parse(sample.at);
  const oldest = new Date(now);
  oldest.setUTCMonth(oldest.getUTCMonth() - RETENTION_MONTHS);
  if (!KNOWN_OPERATIONS.has(sample.operation)) return false;
  if (at > now + DAY_MS || at < oldest.getTime()) return false;
  if (!inRange(sample.wall_ms, DAY_MS)) return false;
  if (!inRange(sample.cores, cores ?? 4096)) return false;
  const cpuBudget = (sample.wall_ms ?? DAY_MS) * (cores ?? 4096) * 1.1; // 10 %: clocks are not read at once
  if (!inRange(sample.cpu_ms, cpuBudget)) return false;
  if (!inRange(sample.ram_delta_bytes, TIB, -TIB)) return false;
  if (!inRange(sample.longest_frame_ms, sample.wall_ms ?? DAY_MS)) return false;
  for (const key of [
    'page_faults',
    'minor_page_faults',
    'major_page_faults',
    'voluntary_ctx_switches',
    'involuntary_ctx_switches',
  ])
    if (!inRange(sample[key], MAX_COUNT)) return false;
  return Object.values(sample.attributes ?? {}).every((value) => inRange(value, MAX_SIZE));
}

/**
 * The samples of a schema-valid report that the app could have sent.
 * @param {object} report parsed by ReportSchema
 * @param {{ now: number, releasedVersions?: string[] }} options releasedVersions:
 *   when not empty, release-channel samples of other versions are dropped
 */
export function plausibleSamples(report, { now, releasedVersions = [] }) {
  if (!plausibleMachine(report.machine)) return [];
  if (
    report.app.channel === 'release' &&
    releasedVersions.length > 0 &&
    !releasedVersions.includes(report.app.version)
  )
    return [];
  const cores = report.machine.logical_cores;
  return report.samples.filter((sample) => plausibleSample(sample, { now, cores }));
}
