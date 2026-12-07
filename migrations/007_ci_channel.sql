-- The "ci" channel: Splinter3D's own benchmarks, measured by the performance CI
-- (ci.splinter3d.com) on its fixed benchmark VM and written through POST /v1/ci/reports
-- with the pre-shared CI_INGEST_TOKEN. The public POST /v1/reports cannot write to it.
--
-- Not user telemetry: it stays out of every public view and of speed_index() (they all
-- read sample_builds), is not purged by the 24-month retention, and gets its own view.

create or replace view sample_builds as
with p as (
    select s.*,
           substring(s.app_version from '^([0-9]+)\.') as v_major,
           substring(s.app_version from '^[0-9]+\.([0-9]+)\.') as v_minor,
           substring(s.app_version from '^[0-9]+\.[0-9]+\.([0-9]+)') as v_patch,
           substring(s.app_version from '^[0-9]+\.[0-9]+\.[0-9]+-([^+]+)') as v_pre
    from samples s
    where s.channel <> 'ci'
)
select p.*,
       case
           when p.channel = 'dev' then 'dev'
           when p.v_pre is not null then 'rc'
           else 'stable'
       end as build,
       -- Each part capped, so a forged "99999999999.0.0" cannot break the arithmetic.
       (least(p.v_major::numeric, 999999) * 1e9 + least(p.v_minor::numeric, 999) * 1e6
            + least(p.v_patch::numeric, 999) * 1e3
            + case when p.v_pre is null then 999
                   else least(coalesce(substring(p.v_pre from '([0-9]{1,6})$')::numeric, 0), 998) end
       )::bigint as version_rank
from p;

-- One row per CI sample: one step of a benchmark scenario, one repetition, in one
-- environment (a machines row: the benchmark VM's OS and template version, CPU, cores, RAM).
--   operation   "ci.<scenario>.<action>", e.g. ci.large-mesh.export; "total" sums a
--               repetition's steps;
--   build       dev (a dev head, version "dev-<commit>"), rc or release;
--   at          when the build was first seen by the CI (re-measuring an old build in a new
--               environment keeps it in place on the time axis).
create view dash_ci as
select s.app_version,
       case
           when s.app_version like 'dev-%' then 'dev'
           when s.app_version like '%-%' then 'rc'
           else 'release'
       end as build,
       s.operation,
       split_part(s.operation, '.', 2) as scenario,
       split_part(s.operation, '.', 3) as action,
       s.at,
       s.wall_ms,
       s.cpu_ms,
       s.cores,
       s.ram_delta_bytes,
       s.page_faults,
       s.voluntary_ctx_switches,
       s.involuntary_ctx_switches,
       case when jsonb_typeof(s.attributes -> 'step') = 'number'
            then (s.attributes ->> 'step')::integer end as step,
       concat_ws(' · ', m.os_version, m.cpu_model, m.logical_cores || ' cores',
                 round(m.ram_bytes / 1073741824.0) || ' GiB') as environment
from samples s
join machines m on m.id = s.machine_id
where s.channel = 'ci';

do $$
begin
    if exists (select from pg_roles where rolname = 'grafana_reader') then
        grant select on dash_ci to grafana_reader;
    end if;
end
$$;
