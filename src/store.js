const SAMPLE_COLUMNS = [
  'sample_id',
  'machine_id',
  'app_version',
  'channel',
  'operation',
  'at',
  'wall_ms',
  'cpu_ms',
  'cores',
  'ram_delta_bytes',
  'longest_frame_ms',
  'page_faults',
  'minor_page_faults',
  'major_page_faults',
  'voluntary_ctx_switches',
  'involuntary_ctx_switches',
  'attributes',
];

const nullable = (value) => (value === undefined ? null : value);

/** To the hour, in UTC: the exact time is not needed and tells about when someone works. */
function toHour(at) {
  const time = new Date(at);
  time.setUTCMinutes(0, 0, 0);
  return time.toISOString();
}

/** Writes validated reports (see schema.js) to PostgreSQL. A "machine" row is a hardware configuration, shared by every install that has it. */
export function createStore(pool) {
  return {
    async insertReport(report) {
      const { machine, app } = report;
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const { rows } = await client.query(
          `insert into machines (os, os_version, arch, cpu_model, logical_cores, ram_bytes)
           values ($1, $2, $3, $4, $5, $6)
           on conflict on constraint machines_profile_key do update set os = excluded.os
           returning id`,
          [
            nullable(machine.os),
            nullable(machine.os_version),
            nullable(machine.arch),
            nullable(machine.cpu_model),
            nullable(machine.logical_cores),
            nullable(machine.ram_bytes),
          ],
        );
        const machineId = rows[0].id;

        const params = [];
        const tuples = report.samples.map((sample) => {
          const row = [
            sample.id,
            machineId,
            app.version,
            app.channel,
            sample.operation,
            toHour(sample.at),
            ...SAMPLE_COLUMNS.slice(6, -1).map((column) => nullable(sample[column])),
            JSON.stringify(sample.attributes ?? {}),
          ];
          const first = params.length + 1;
          params.push(...row);
          return `(${row.map((_, i) => `$${first + i}`).join(', ')})`;
        });
        await client.query(
          `insert into samples (${SAMPLE_COLUMNS.join(', ')}) values ${tuples.join(', ')}
           on conflict (sample_id) do nothing`,
          params,
        );
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },

    /**
     * Deletes samples older than `months`, then the configurations no sample uses any more.
     * The "ci" channel is kept: the project's own benchmarks, not user telemetry.
     */
    async purgeOlderThan(months) {
      await pool.query(
        `delete from samples where at < now() - make_interval(months => $1) and channel <> 'ci'`,
        [months],
      );
      await pool.query(
        'delete from machines m where not exists (select 1 from samples s where s.machine_id = m.id)',
      );
    },

    async ping() {
      await pool.query('select 1');
    },
  };
}
