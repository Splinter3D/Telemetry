import { z } from 'zod';

/** The largest number of samples one request may carry. */
export const MAX_SAMPLES = 500;

const duration = z.number().finite().nonnegative();
const count = z.number().int().nonnegative();
const machineText = z.string().max(128);

const Sample = z
  .object({
    // Random per sample: the app may send a sample again (it crashed before
    // learning it was accepted), and the server keeps one copy.
    id: z.uuid(),
    operation: z
      .string()
      .max(64)
      .regex(/^[a-z0-9_.-]+$/),
    at: z.iso.datetime({ offset: true }),
    wall_ms: duration.optional(),
    cpu_ms: duration.optional(),
    cores: duration.optional(),
    ram_delta_bytes: z.number().int().optional(),
    longest_frame_ms: duration.optional(),
    page_faults: count.optional(),
    minor_page_faults: count.optional(),
    major_page_faults: count.optional(),
    voluntary_ctx_switches: count.optional(),
    involuntary_ctx_switches: count.optional(),
    attributes: z
      .record(z.string().regex(/^[a-z0-9_]{1,32}$/), z.number().finite())
      .refine((attributes) => Object.keys(attributes).length <= 16, 'at most 16 attributes')
      .optional(),
  })
  .strict();

// Semver only: the dashboard sorts versions by their numeric core.
const SemVer = z
  .string()
  .max(32)
  .regex(
    /^\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/,
  );

const Machine = z
  .object({
    os: machineText.optional(),
    os_version: machineText.optional(),
    arch: machineText.optional(),
    cpu_model: machineText.optional(),
    logical_cores: count.optional(),
    ram_bytes: count.optional(),
  })
  .strict();

/**
 * A report as Splinter3D sends it to POST /v1/reports (wire format, schema 1).
 * Absent metrics are left undefined; unknown keys are refused, so nothing the
 * app did not mean to send (a path, an address, an identifier) can slip in.
 * Anonymous: nothing in it says which install sent it.
 */
export const ReportSchema = z
  .object({
    schema: z.literal(1),
    app: z.object({ version: SemVer, channel: z.enum(['release', 'dev']) }).strict(),
    machine: Machine,
    samples: z.array(Sample).min(1).max(MAX_SAMPLES),
  })
  .strict();

/**
 * A report of the performance CI (ci.splinter3d.com) to POST /v1/ci/reports: the same wire
 * format, in the protected "ci" channel. Its machine is the benchmark VM (os_version holds
 * its template version). Versions: a release or RC ("0.3.0", "0.3.0-rc.6"), or a dev head
 * ("dev-<commit>"). Sample times are when the CI first saw the build, possibly long ago.
 */
export const CiReportSchema = z
  .object({
    schema: z.literal(1),
    app: z
      .object({
        version: z.union([SemVer, z.string().regex(/^dev-[0-9a-f]{7,40}$/)]),
        channel: z.literal('ci'),
      })
      .strict(),
    machine: Machine,
    samples: z.array(Sample).min(1).max(MAX_SAMPLES),
  })
  .strict();
