-- One row per distinct machine profile of an install (an upgrade of the OS or
-- RAM makes a new row, so charts group runs by the hardware they ran on).
create table machines (
    id            bigserial primary key,
    install_id    uuid        not null,
    os            text,
    os_version    text,
    arch          text,
    cpu_model     text,
    logical_cores integer,
    ram_bytes     bigint,
    first_seen    timestamptz not null default now(),
    constraint machines_profile_key unique nulls not distinct
        (install_id, os, os_version, arch, cpu_model, logical_cores, ram_bytes)
);

-- One row per measured operation. Metrics a platform cannot provide are NULL.
create table samples (
    id                       bigserial primary key,
    received_at              timestamptz not null default now(),
    machine_id               bigint      not null references machines (id),
    app_version              text        not null,
    channel                  text        not null,
    operation                text        not null,
    at                       timestamptz not null,
    wall_ms                  double precision,
    cpu_ms                   double precision,
    cores                    double precision,
    ram_delta_bytes          bigint,
    longest_frame_ms         double precision,
    page_faults              bigint,
    minor_page_faults        bigint,
    major_page_faults        bigint,
    voluntary_ctx_switches   bigint,
    involuntary_ctx_switches bigint,
    attributes               jsonb       not null default '{}'
);

create index samples_operation_version_idx on samples (operation, app_version);
create index samples_at_idx on samples (at);

-- Superseded by 002_public_views.sql, which revokes these grants: Grafana reads views only.
do $$
begin
    if exists (select from pg_roles where rolname = 'grafana_reader') then
        grant select on machines, samples to grafana_reader;
    end if;
end
$$;
