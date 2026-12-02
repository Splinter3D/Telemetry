# Splinter3D telemetry backend

Receives the **opt-in** performance telemetry Splinter3D sends (off by default, enabled in
*Settings → Privacy*), stores it in PostgreSQL, and publishes it on a Grafana dashboard with its
privacy page. The same nginx front also serves the static `www.splinter3d.com` landing page
(`landing/`).

| Service   | Image                   | Role                                                                       |
| --------- | ----------------------- | -------------------------------------------------------------------------- |
| `api`     | built from `Dockerfile` | Node/Express: `POST /v1/reports` (validates, stores), `GET /healthz`       |
| `db`      | `postgres:17-alpine`    | `machines` (hardware configurations)/`samples` tables, `dash_*` views (`migrations/`) |
| `grafana` | `grafana/grafana-oss`   | the *Splinter3D performance* dashboard, public read-only (anonymous viewer) |
| `web`     | built from `web/Dockerfile` | nginx: `www.splinter3d.com` (the landing page, built from `landing/`); `perf.splinter3d.com`: `/privacy/` (static), everything else → Grafana |

## Run it

```bash
cp .env.example .env    # then fill in the three passwords
docker compose up -d --build
```

Both published ports listen on `127.0.0.1` only; put the host's reverse proxy (TLS) in front:

| Public name                | Proxied to                    |
| -------------------------- | ----------------------------- |
| `telemetry.splinter3d.com` | `127.0.0.1:${API_PORT:-8080}` |
| `perf.splinter3d.com`      | `127.0.0.1:${WEB_PORT:-8081}` |
| `www.splinter3d.com`       | `127.0.0.1:${WEB_PORT:-8081}` |
| `splinter3d.com` (optional) | `127.0.0.1:${WEB_PORT:-8081}` (redirected to `www`) |

The proxy must keep the `Host` header: nginx picks the site by name (any unknown name gets the
dashboard).

The proxy should set `X-Forwarded-For` (the API rate-limits per client, in memory) and
`X-Forwarded-Proto`. Grafana's admin login (`admin` / `GF_ADMIN_PASSWORD`) is only needed to
edit; the dashboard itself is provisioned from `grafana/dashboards/` and reloaded from there.

## Privacy

Telemetry is **anonymous**: reports carry no install id or other identifier, so nothing ties
samples to a machine or a person over time (and there is nothing per person to erase). A
`machines` row is a hardware configuration shared by every install that has it. Times are
stored to the hour. Samples older than 24 months are deleted (at start, then daily).

The API never stores or logs client addresses (access logs hold method, path, status and
duration only; nginx logs no address either). **The host's reverse proxy must not log them
either** (e.g. an access-log format without the client address), or the privacy page's promise
is broken. Recent Grafana versions also keep a table of anonymous devices (with their address)
for anonymous viewers: check what your Grafana version stores before going public.

Grafana's anonymous viewers can send any SQL to its datasource, so its database role
(`grafana_reader`) reads only two views (`migrations/004_anonymous.sql`): `dash_samples`
(dates rounded to the day; OS, arch, CPU model and RAM rounded to a power of two, no OS version
or core count) and `dash_configurations` (configuration counts), with a 5 s
statement timeout and 5 connections at most. Never grant it the raw tables. Reports carry no file names, paths or user names:
unknown fields are rejected. What is collected is described to users at
[`web/privacy/index.html`](../web/privacy/index.html), served at `https://perf.splinter3d.com/privacy`.
Keep it in step with any change to the wire format.

## Keeping fake data out

Nobody can prove a report came from the real app: anything built into it can be extracted. The
API limits what a forger can do to the public charts instead:

- the schema refuses anything the app does not send (unknown keys, bad formats);
- [`src/plausible.js`](../src/plausible.js) drops samples the app could not have measured:
  unknown operations (**add new ones to `KNOWN_OPERATIONS`**), times ahead or past retention,
  impossible values (more CPU than the machine has, a freeze longer than the call...), and an
  implausible machine drops the whole report. Set `RELEASED_VERSIONS` to also drop
  `release`-channel samples of versions you never released;
- one address may store at most `DAILY_SAMPLES_PER_ADDRESS` samples a day (`429` beyond, the
  app retries later), on top of 60 requests a minute. Counts are kept in memory under a keyed
  hash of the address, never the address; the app itself records at most 1000 samples a day;
- to clean up, delete the offending rows in `samples` (by time range, version, operation...).

## Wire format

`POST /v1/reports`, `Content-Type: application/json`, at most 1 MiB and 500 samples, defined and
validated by [`src/schema.js`](../src/schema.js) (`schema: 1`). Each sample has a random `id`,
so a resent sample is stored once. Answers `202` with `{accepted, dropped}` (implausible samples
are dropped, not refused), `400` for an invalid report, `413` when too large, `429` when rate
limited, `503` when the database is down. The client is Splinter3D's `src/platform/telemetry/`.

## Develop

```bash
npm ci
npm test                  # node:test + supertest, no database needed
bash scripts/style.sh     # prettier + eslint (--check to only check)
```

To change the database, add `migrations/NNN_description.sql`: the API applies every file not
applied yet, in name order, at startup (recorded in `schema_migrations`). Never edit an applied
migration. Grafana's `grafana_reader` role sees nothing new unless a migration grants it a
view (never a raw table: see Privacy).

## Release

`scripts/release.sh` (Commitizen) bumps the version, writes the changelog, tags and pushes.

## Landing page

`landing/` is the `www.splinter3d.com` site: a Vite + React single-page app, fully static. It has
no backend, no contact form or section and no newsletter (`contact@splinter3d.com` only appears
in the legal pages, for privacy requests). It loads nothing from other hosts (the Inter font is bundled), sets no cookies
(theme and language stay in `localStorage`), and nginx serves it with a strict
`Content-Security-Policy` (`web/landing-headers.conf`): keep it that way, or update its privacy
policy (`landing/src/translation/resources/privacy.ts`) to match.

```bash
cd landing && npm ci && npm run dev    # local development
docker compose up -d --build web       # rebuild the image after a change
```
