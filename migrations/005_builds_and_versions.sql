-- Public views for the per-version dashboard:
--   build        dev (dev channel), rc (release channel, a pre-release: 0.3.0-rc.2) or
--                stable (release channel, a plain version: 0.3.0) - the dashboards'
--                "Build" filter, rc and stable by default;
--   version_rank orders versions (0.3.0-rc.9 < 0.3.0-rc.10 < 0.3.0);
--   logical_cores back in the public view, to set cores used against total cores;
--   triangles, file_bytes out of the attributes, for size-normalised indexes;
--   dash_versions one point per version for the curves (when it first appeared).

drop view dash_configurations;
drop view dash_samples;

-- Internal (never granted to grafana_reader): the raw rows plus build and version rank.
create view sample_builds as
with p as (
    select s.*,
           substring(s.app_version from '^([0-9]+)\.') as v_major,
           substring(s.app_version from '^[0-9]+\.([0-9]+)\.') as v_minor,
           substring(s.app_version from '^[0-9]+\.[0-9]+\.([0-9]+)') as v_patch,
           substring(s.app_version from '^[0-9]+\.[0-9]+\.[0-9]+-([^+]+)') as v_pre
    from samples s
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

create view dash_samples as
select s.app_version,
       s.channel,
       s.build,
       s.version_rank,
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
       case when jsonb_typeof(s.attributes -> 'triangles') = 'number'
            then (s.attributes ->> 'triangles')::double precision end as triangles,
       case when jsonb_typeof(s.attributes -> 'file_bytes') = 'number'
            then (s.attributes ->> 'file_bytes')::double precision end as file_bytes,
       m.os,
       m.arch,
       m.cpu_model,
       m.logical_cores,
       (2 ^ round(log(2, nullif(m.ram_bytes, 0)::numeric)))::bigint as ram_bytes
from sample_builds s
join machines m on m.id = s.machine_id;

-- How many hardware configurations sent each operation.
create view dash_configurations as
select s.build, s.channel, s.operation, m.os, count(distinct m.id) as configurations
from sample_builds s
join machines m on m.id = s.machine_id
group by s.build, s.channel, s.operation, m.os;

-- One row per build and version: where its point goes on the per-version curves (the
-- day it first appeared; versions first seen the same day are spread 2 h apart, in
-- version order, so no two points share a time), and how many samples it has.
create view dash_versions as
with v as (
    select build, app_version, max(version_rank) as version_rank,
           date_trunc('day', min(at)) as first_seen, count(*) as samples
    from sample_builds
    group by build, app_version
)
select build,
       app_version,
       version_rank,
       first_seen,
       first_seen + (row_number() over (partition by first_seen order by version_rank, build) - 1)
           * interval '2 hours' as at,
       samples
from v;

do $$
begin
    if exists (select from pg_roles where rolname = 'grafana_reader') then
        revoke all on sample_builds from grafana_reader;
        grant select on dash_samples, dash_configurations, dash_versions to grafana_reader;
    end if;
end
$$;
