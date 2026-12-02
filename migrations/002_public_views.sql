-- What the public dashboard may read. Grafana's anonymous viewers can send any
-- SQL its datasource accepts, so its role sees only these views: no install id,
-- no row ids, dates rounded to the day - never the raw tables.

create view dash_samples as
select s.app_version,
       s.channel,
       s.operation,
       date_trunc('day', s.at) as at,
       s.wall_ms,
       s.cpu_ms,
       s.cores,
       s.ram_delta_bytes,
       s.longest_frame_ms,
       s.page_faults,
       s.minor_page_faults,
       s.major_page_faults,
       s.voluntary_ctx_switches,
       s.involuntary_ctx_switches,
       s.attributes,
       m.os,
       m.os_version,
       m.arch,
       m.cpu_model,
       m.logical_cores,
       m.ram_bytes
from samples s
join machines m on m.id = s.machine_id;

-- How many installs sent each operation: a count, never the ids.
create view dash_machines as
select s.channel, s.operation, m.os, count(distinct m.install_id) as machines
from samples s
join machines m on m.id = s.machine_id
group by s.channel, s.operation, m.os;

do $$
begin
    if exists (select from pg_roles where rolname = 'grafana_reader') then
        revoke all on machines, samples, schema_migrations from grafana_reader;
        alter default privileges for role telemetry in schema public revoke select on tables from grafana_reader;
        grant select on dash_samples, dash_machines to grafana_reader;
        -- A public query must not tie up the database the ingest API writes to.
        alter role grafana_reader set statement_timeout = '5s';
        alter role grafana_reader connection limit 5;
    end if;
end
$$;
