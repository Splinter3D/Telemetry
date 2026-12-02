-- Telemetry becomes anonymous: no install id. A machines row is now a hardware
-- configuration shared by every install that has it, and times are kept to the hour.

-- Depends on machines.install_id.
drop view if exists dash_machines;

-- Rows that differed only by install id become one configuration.
update samples s
set machine_id = k.keep
from (
    select id,
           min(id) over (partition by os, os_version, arch, cpu_model, logical_cores, ram_bytes) as keep
    from machines
) k
where s.machine_id = k.id and k.id <> k.keep;
delete from machines m where not exists (select 1 from samples s where s.machine_id = m.id);

alter table machines drop constraint machines_profile_key;
alter table machines drop column install_id;
alter table machines add constraint machines_profile_key unique nulls not distinct
    (os, os_version, arch, cpu_model, logical_cores, ram_bytes);

-- To the hour, received_at and first_seen included: they would date a sample to the second.
update samples set at = date_trunc('hour', at), received_at = date_trunc('hour', received_at);
update machines set first_seen = date_trunc('hour', first_seen);
alter table samples alter column received_at set default date_trunc('hour', now());
alter table machines alter column first_seen set default date_trunc('hour', now());

-- Public views: coarser hardware (no OS version, core count or exact RAM), so a rare
-- machine is harder to single out. RAM is rounded to a power of two.
drop view dash_samples;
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
       m.arch,
       m.cpu_model,
       (2 ^ round(log(2, nullif(m.ram_bytes, 0)::numeric)))::bigint as ram_bytes
from samples s
join machines m on m.id = s.machine_id;

-- How many hardware configurations sent each operation.
create view dash_configurations as
select s.channel, s.operation, m.os, count(distinct m.id) as configurations
from samples s
join machines m on m.id = s.machine_id
group by s.channel, s.operation, m.os;

do $$
begin
    if exists (select from pg_roles where rolname = 'grafana_reader') then
        grant select on dash_samples, dash_configurations to grafana_reader;
    end if;
end
$$;
