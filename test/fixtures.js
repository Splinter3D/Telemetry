/** A valid report, as Splinter3D sends it (wire format, schema 1), recorded `hoursAgo` hours ago. */
export function validReport({ hoursAgo = 1 } = {}) {
  const at = new Date(Date.now() - hoursAgo * 3_600_000);
  at.setUTCMinutes(0, 0, 0); // the app sends times to the hour
  return {
    schema: 1,
    app: { version: '0.3.0-rc.3', channel: 'release' },
    machine: {
      os: 'macOS',
      os_version: '27.2',
      arch: 'arm64',
      cpu_model: 'Apple M4',
      logical_cores: 10,
      ram_bytes: 34359738368,
    },
    samples: [
      {
        id: '5b1f3a2e-9c4d-4e8f-a1b2-c3d4e5f6a7b8',
        operation: 'model.import',
        at: at.toISOString(),
        wall_ms: 120.5,
        cpu_ms: 300.1,
        cores: 2.49,
        ram_delta_bytes: 52428800,
        longest_frame_ms: 16.7,
        page_faults: 1200,
        minor_page_faults: 1190,
        major_page_faults: 10,
        voluntary_ctx_switches: 40,
        involuntary_ctx_switches: 12,
        attributes: { triangles: 120000, file_bytes: 5000000 },
      },
    ],
  };
}

/** A copy of `report` whose single sample has these fields changed. */
export function withSample(report, fields) {
  return { ...report, samples: [{ ...report.samples[0], ...fields }] };
}

/** A store that keeps reports in memory; set fail to make it throw. */
export function fakeStore({ fail = false, pingFails = false } = {}) {
  return {
    reports: [],
    async insertReport(report) {
      if (fail) throw new Error('db down');
      this.reports.push(report);
    },
    async ping() {
      if (pingFails) throw new Error('db down');
    },
  };
}
