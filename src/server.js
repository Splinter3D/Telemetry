import pg from 'pg';
import { createApp } from './app.js';
import { migrate } from './migrate.js';
import { RETENTION_MONTHS } from './plausible.js';
import { createStore } from './store.js';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}
const port = Number(process.env.PORT ?? 8080);

const pool = new pg.Pool({ connectionString: databaseUrl, max: 10 });
pool.on('error', (error) => console.error(`database pool error: ${error.message}`));

const applied = await migrate(pool, new URL('../migrations', import.meta.url));
if (applied.length) console.log(`applied migrations: ${applied.join(', ')}`);

const store = createStore(pool);
const releasedVersions = (process.env.RELEASED_VERSIONS ?? '')
  .split(',')
  .map((version) => version.trim())
  .filter(Boolean);
const dailySamples = Number(process.env.DAILY_SAMPLES_PER_ADDRESS || 20_000);
// Pre-shared with the performance CI: the only writer of the "ci" channel.
const ciToken = process.env.CI_INGEST_TOKEN || undefined;
if (ciToken && ciToken.length < 32) {
  console.error('CI_INGEST_TOKEN must be at least 32 characters');
  process.exit(1);
}

const server = createApp({
  store,
  releasedVersions,
  dailyLimit: { samples: dailySamples },
  ciToken,
}).listen(port, () => console.log(`telemetry API listening on :${port}`));

// Retention: at start, then daily.
async function purge() {
  try {
    await store.purgeOlderThan(RETENTION_MONTHS);
  } catch (error) {
    console.error(`purge failed: ${error.message}`);
  }
}
await purge();
const purgeTimer = setInterval(purge, 86_400_000);
purgeTimer.unref();

let stopping = false;
async function stop(signal) {
  if (stopping) return;
  stopping = true;
  console.log(`${signal}: shutting down`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}
process.on('SIGTERM', () => stop('SIGTERM'));
process.on('SIGINT', () => stop('SIGINT'));
