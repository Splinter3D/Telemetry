# Splinter3D telemetry backend

Receives the **opt-in** performance telemetry Splinter3D sends (off by default, enabled in
*Settings → Privacy*), stores it in PostgreSQL, and publishes it on a Grafana dashboard with its
privacy page. The same nginx front also serves the static `www.splinter3d.com` landing page
(`landing/`).

| Service   | Image                   | Role                                                                       |
| --------- | ----------------------- | -------------------------------------------------------------------------- |
| `api`     | built from `Dockerfile` | Node/Express: `POST /v1/reports` (validates, stores), `GET /healthz`       |
| `db`      | `postgres:19-alpine`    | `machines` (hardware configurations)/`samples` tables, `dash_*` views (`migrations/`) |
| `grafana` | `grafana/grafana-oss`   | three dashboards, public read-only (anonymous viewer): *Splinter3D performance* (by operation), *Splinter3D performance by version* (curves) and *Splinter3D CI benchmarks* (the performance CI's results) |
| `web`     | built from `web/Dockerfile` | nginx: `www.splinter3d.com` (the landing page, built from `landing/`); `perf.splinter3d.com`: `/privacy/` (static), everything else → Grafana |

## Run it

```bash
cp .env.example .env    # then fill in the three passwords
docker compose up -d --build
```

Both published ports listen on `127.0.0.1` only; a Cloudflare Tunnel
(`cloudflared`, which carries the TLS traffic from Cloudflare) publishes them:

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
duration only; nginx logs no address either). **Nothing in front may log them either**, or the privacy page's
promise is broken: keep `cloudflared` at its default `info` log level (`debug` logs request headers,
which hold the address). Grafana would keep a table of anonymous devices (browser fingerprint, address,
browser): our image removes the code that computes the fingerprint (`grafana/remove-fingerprint.sh`; the
build fails if a new Grafana version changes it), and nginx strips the headers it needs
(`web/grafana-proxy.conf`), so always publish Grafana through nginx. HTML pages are sent with `Cache-Control: no-transform`, which stops Cloudflare from
adding its scripts to them.

Grafana's anonymous viewers can send any SQL to its datasource, so its database role
(`grafana_reader`) reads only three views (`migrations/005_builds_and_versions.sql`):
`dash_samples` (dates rounded to the day; OS, arch, CPU model, core count and RAM rounded to a
power of two, no OS version), `dash_configurations` (configuration counts) and `dash_versions`
(one row per version: build, first day seen, sample count), plus `dash_ci` (the performance CI's
benchmarks, `migrations/007_ci_channel.sql`), with a 5 s
statement timeout and 5 connections at most. Never grant it the raw tables. Reports carry no file names, paths or user names:
unknown fields are rejected. What is collected is described to users at
[`web/privacy/index.html`](../web/privacy/index.html) and, in French,
[`web/privacy/fr/index.html`](../web/privacy/fr/index.html), served at
`https://perf.splinter3d.com/privacy`. Keep both in step with any change to the wire format.

## Dashboards

Both filter on **Build**: `dev` (development builds), `rc` (release channel, pre-release version
such as `0.3.0-rc.2`) and `stable` (release channel, plain version); `rc` and `stable` are
selected by default. The build and the version order (`0.3.0-rc.9` < `0.3.0-rc.10` < `0.3.0`)
are computed in the views.

*Splinter3D performance by version* draws one point per version, on the day it first appeared
(vertical markers name the versions), joined into curves:

- **Speed index** (`speed_index()`, `migrations/006_speed_index.sql`): 100 at a reference version,
  higher is faster, **corrected for which machines ran each version**. Each call's cost (ms per
  million triangles when the model size is known, wall time otherwise) is modelled as
  `ln(cost) = a[version] + b[configuration, operation]`, fitted by weighted least squares on the
  log median cost of each (version, configuration, operation) cell, weight = its call count
  capped at 20. `b` absorbs the hardware, so versions are only compared on the same machines; a
  configuration that ran a single version does not move the result. Index = `100 × exp(a[ref] −
  a[version])`, `ref` being the earliest version of the largest group of versions linked by shared
  configurations; versions outside it get no index (*Comparable: no* in the Versions table). One
  curve per build;
- wall time (median, 90th percentile), throughput (million triangles/s, file bytes/s),
  throughput per core used, cores used vs total cores, CPU utilization (cores used / total
  cores), CPU time and memory per million triangles, longest UI freeze, page faults and context
  switches per second.

The other curves are medians over every machine that sent a version: a version run mostly on
faster hardware looks faster there (not in the speed index). The OS filter narrows it down.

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

## The `ci` channel (performance CI)

The performance CI ([CI-Server](https://github.com/Splinter3D/CI-Server), `ci.splinter3d.com`)
measures every dev head, RC and release on its fixed benchmark VM and writes the results here,
in the **protected `ci` channel**, through `POST /v1/ci/reports` with
`Authorization: Bearer <CI_INGEST_TOKEN>`. The token is pre-shared: the CI server's
`PERF_INGEST_TOKEN`. Without `CI_INGEST_TOKEN` the endpoint does not exist. A wrong token gets
`401`, and the public `/v1/reports` refuses the `ci` channel.

- **Format:** the same wire format (`CiReportSchema`). The machine is the benchmark VM, with its
  template version in `os_version`. Versions are `0.3.0`, `0.3.0-rc.6` or `dev-<commit>`.
  Operations are `ci.<scenario>.<action>`, plus `ci.<scenario>.total`. Each sample's time is
  when the CI first saw the build. Sample ids are derived from the CI run, so a resent report
  is stored once.
- **Isolation:** it is not user telemetry, so it stays out of every public view and of
  `speed_index()` (`sample_builds` filters it out), and the 24-month retention does not
  purge it.
- **Dashboard:** *Splinter3D CI benchmarks* (`grafana/dashboards/splinter3d-ci.json`,
  `perf.splinter3d.com/d/splinter3d-ci`) graphs it per environment, from the `dash_ci` view.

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
# speed_index() against PostgreSQL (skipped without TEST_DATABASE_URL), e.g. in the compose stack:
docker compose exec db createdb -U telemetry speedtest
docker run --rm --network <project>_default -v "$PWD":/app -w /app \
  -e TEST_DATABASE_URL=postgres://telemetry:<password>@db:5432/speedtest node:25-alpine npm test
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
