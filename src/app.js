import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import express from 'express';
import { rateLimit as limiter } from 'express-rate-limit';
import { plausibleSamples } from './plausible.js';
import { CiReportSchema, ReportSchema } from './schema.js';

const invalid = { error: 'invalid report' };
const unavailable = { error: 'unavailable' };

/**
 * One log line per request: method, path, status and duration. Never the
 * client address or headers, which the privacy policy promises not to keep.
 */
function accessLog(req, res, next) {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${req.method} ${req.path} ${res.statusCode} ${ms.toFixed(1)}ms`);
  });
  next();
}

const DAY_MS = 86_400_000;

/** Compares a bearer token with the expected one in constant time (whatever their lengths). */
function tokenMatches(header, expected) {
  const match = /^Bearer (\S+)$/.exec(header ?? '');
  if (!match) return false;
  const digest = (value) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(match[1]), digest(expected));
}

/**
 * The ingest API.
 * @param {{ store: { insertReport(report): Promise<void>, ping(): Promise<void> },
 *           rateLimit?: { windowMs: number, limit: number },
 *           dailyLimit?: { samples: number, now?: () => number },
 *           releasedVersions?: string[], ciToken?: string }} options
 *   dailyLimit: samples one address may have stored a day (beyond: 429, the app retries later);
 *   releasedVersions: see plausibleSamples;
 *   ciToken: the pre-shared token of POST /v1/ci/reports (the performance CI); unset, that
 *   endpoint does not exist
 */
export function createApp({
  store,
  rateLimit = { windowMs: 60_000, limit: 60 },
  dailyLimit = { samples: 20_000 },
  releasedVersions = [],
  ciToken,
}) {
  const app = express();
  const now = dailyLimit.now ?? Date.now;
  // Samples stored today per address. Keyed by a keyed hash, never the address itself;
  // the key is random per process and the counts are cleared every day: nothing to trace back.
  const addressKey = randomBytes(32);
  app.locals.dailyCounts = new Map();
  let countedDay = Math.floor(now() / DAY_MS);
  const countFor = (ip) => {
    const day = Math.floor(now() / DAY_MS);
    if (day !== countedDay) {
      countedDay = day;
      app.locals.dailyCounts.clear();
    }
    const key = createHmac('sha256', addressKey)
      .update(ip ?? '')
      .digest('hex')
      .slice(0, 32);
    return { key, count: app.locals.dailyCounts.get(key) ?? 0 };
  };

  app.disable('x-powered-by');
  // Behind the host's reverse proxy: the limiter keys on the forwarded address (in memory only).
  app.set('trust proxy', 1);
  app.use(accessLog);

  app.get('/healthz', async (_req, res) => {
    try {
      await store.ping();
      res.json({ status: 'ok' });
    } catch {
      res.status(503).json(unavailable);
    }
  });

  app.post(
    '/v1/reports',
    limiter({ ...rateLimit, standardHeaders: 'draft-7', legacyHeaders: false }),
    (req, res, next) => (req.is('application/json') ? next() : res.status(415).json(invalid)),
    express.json({ limit: '1mb' }),
    async (req, res) => {
      const parsed = ReportSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json(invalid);
      const samples = plausibleSamples(parsed.data, { now: now(), releasedVersions });
      const outcome = {
        accepted: samples.length,
        dropped: parsed.data.samples.length - samples.length,
      };
      if (samples.length === 0) return res.status(202).json(outcome);

      const { key, count } = countFor(req.ip);
      if (count + samples.length > dailyLimit.samples)
        return res.status(429).json({ error: 'daily limit reached' });
      try {
        await store.insertReport({ ...parsed.data, samples });
      } catch (error) {
        console.error(`ingest failed: ${error.message}`);
        return res.status(503).json(unavailable);
      }
      app.locals.dailyCounts.set(key, count + samples.length);
      res.status(202).json(outcome);
    },
  );

  // The performance CI's benchmarks, in the protected "ci" channel: only with the token.
  // Trusted, so none of the public endpoint's plausibility or daily limits apply.
  if (ciToken)
    app.post(
      '/v1/ci/reports',
      limiter({ ...rateLimit, standardHeaders: 'draft-7', legacyHeaders: false }),
      (req, res, next) =>
        tokenMatches(req.get('authorization'), ciToken)
          ? next()
          : res.status(401).json({ error: 'unauthorized' }),
      (req, res, next) => (req.is('application/json') ? next() : res.status(415).json(invalid)),
      express.json({ limit: '1mb' }),
      async (req, res) => {
        const parsed = CiReportSchema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json(invalid);
        try {
          await store.insertReport(parsed.data);
        } catch (error) {
          console.error(`CI ingest failed: ${error.message}`);
          return res.status(503).json(unavailable);
        }
        res.status(202).json({ accepted: parsed.data.samples.length, dropped: 0 });
      },
    );

  app.use((_req, res) => res.status(404).json({ error: 'not found' }));

  // eslint-disable-next-line no-unused-vars -- Express tells error handlers apart by their 4 parameters.
  app.use((error, _req, res, _next) => {
    if (error.type === 'entity.too.large') return res.status(413).json({ error: 'too large' });
    if (error.type === 'entity.parse.failed') return res.status(400).json(invalid);
    console.error(`unexpected error: ${error.message}`);
    res.status(500).json({ error: 'internal error' });
  });

  return app;
}
