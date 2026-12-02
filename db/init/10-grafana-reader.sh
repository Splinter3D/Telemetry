#!/usr/bin/env bash
# Runs once, when the database volume is first created: the read-only role
# Grafana queries with. Which views it may read, its statement timeout and its
# connection limit are set by the API's migrations (migrations/002_public_views.sql).
set -euo pipefail

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
    -v reader_password="$GRAFANA_DB_PASSWORD" <<'SQL'
create role grafana_reader login password :'reader_password' connection limit 5;
alter role grafana_reader set statement_timeout = '5s';
grant connect on database telemetry to grafana_reader;
grant usage on schema public to grafana_reader;
SQL
