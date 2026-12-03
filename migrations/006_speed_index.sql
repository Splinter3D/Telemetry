-- speed_index(): how fast each version is, corrected for which machines ran it.
--
-- A naive median per version mixes hardware: a version run mostly on fast machines
-- looks fast. Instead, each call's cost is explained by two factors,
--
--     ln(cost) = a[version] + b[configuration, operation] + noise,
--
-- fitted by weighted least squares on cells (version, configuration, operation group):
--     y = ln(median cost of the cell's calls), weight w = min(number of calls, 20).
-- b absorbs how fast a configuration is at an operation, so a version is only ever
-- compared with other versions on the same hardware: a configuration that ran a single
-- version tells nothing about speed and does not move the result. The index is
--     100 * exp(a[reference] - a[version])          (higher is faster),
-- the reference being the earliest version of the largest group of versions linked by
-- shared configurations. Versions outside that group share no hardware with it, cannot
-- be compared, and get no index (comparable = false).
--
-- Cost of a call: ms per million triangles when its size is known, else its wall time
-- (sized and unsized calls of an operation are separate groups).
--
-- Eliminating b leaves a small linear system in a, L a = r (a weighted graph Laplacian
-- over versions), solved by Gaussian elimination with a[reference] = 0.

create function speed_index(
    p_builds     text[],
    p_oses       text[],
    p_operations text[],
    p_from       timestamptz,
    p_to         timestamptz
)
returns table (
    "time"         timestamptz,
    build          text,
    app_version    text,
    speed_index    double precision,
    configurations integer,
    comparable     boolean
)
language plpgsql
stable
security definer -- reads the raw tables, returns aggregates only
set search_path = public, pg_temp
as $$
declare
    v_build   text[];
    v_version text[];
    v_time    timestamptz[];
    v_cfg     integer[];
    nv        integer;
    c_v       integer[]; -- cells, ordered by configuration group
    c_g       integer[];
    c_y       double precision[];
    c_w       double precision[];
    ncell     integer;
    lap       double precision[];
    rhs       double precision[];
    comp      integer[];
    comp_size integer[];
    stack     integer[];
    ncomp     integer := 0;
    main      integer;
    ref       integer;
    idx       integer[];
    m         integer;
    mat       double precision[];
    vec       double precision[];
    a         double precision[];
    i integer; j integer; k integer; p integer; q integer; s integer; e integer;
    w_sum double precision; wy_sum double precision; f double precision; tmp double precision;
begin
    -- Versions shown, in the order the dashboard draws them.
    select array_agg(d.build order by d.at, d.version_rank, d.build),
           array_agg(d.app_version order by d.at, d.version_rank, d.build),
           array_agg(d.at order by d.at, d.version_rank, d.build)
    into v_build, v_version, v_time
    from dash_versions d
    where d.build = any (p_builds) and d.at >= p_from and d.at <= p_to;
    nv := coalesce(array_length(v_build, 1), 0);
    if nv = 0 then
        return;
    end if;

    -- Cells: one per version, configuration and operation group.
    with vs as (
        select t.b, t.v, t.ord::integer as ord
        from unnest(v_build, v_version) with ordinality as t(b, v, ord)
    ),
    calls as (
        select vs.ord, s.machine_id, s.operation,
               t.n > 0 as sized,
               case when t.n > 0 then s.wall_ms / t.n * 1e6 else s.wall_ms end as cost
        from sample_builds s
        join vs on vs.b = s.build and vs.v = s.app_version
        join machines mc on mc.id = s.machine_id
        cross join lateral (
            select case when jsonb_typeof(s.attributes -> 'triangles') = 'number'
                        then (s.attributes ->> 'triangles')::double precision else 0 end as n
        ) t
        where mc.os = any (p_oses) and s.operation = any (p_operations) and s.wall_ms > 0
    ),
    cells as (
        select ord, dense_rank() over (order by machine_id, operation, sized)::integer as g,
               ln(percentile_cont(0.5) within group (order by cost)) as y,
               least(count(*), 20)::double precision as w
        from calls
        group by ord, machine_id, operation, sized
    )
    select array_agg(ord order by g, ord), array_agg(g order by g, ord),
           array_agg(y order by g, ord), array_agg(w order by g, ord)
    into c_v, c_g, c_y, c_w
    from cells;
    ncell := coalesce(array_length(c_v, 1), 0);

    -- Configurations that ran each version.
    with vs as (
        select t.b, t.v, t.ord from unnest(v_build, v_version) with ordinality as t(b, v, ord)
    )
    select array_agg(coalesce(n.cnt, 0)::integer order by vs.ord)
    into v_cfg
    from vs
    left join lateral (
        select count(distinct s.machine_id) as cnt
        from sample_builds s join machines mc on mc.id = s.machine_id
        where s.build = vs.b and s.app_version = vs.v
          and mc.os = any (p_oses) and s.operation = any (p_operations) and s.wall_ms > 0
    ) n on true;

    -- L and r: each configuration group adds diag(w) - w w^T / W and w y - w (w . y) / W.
    lap := array_fill(0::double precision, array[nv, nv]);
    rhs := array_fill(0::double precision, array[nv]);
    s := 1;
    while s <= ncell loop
        e := s;
        while e < ncell and c_g[e + 1] = c_g[s] loop
            e := e + 1;
        end loop;
        w_sum := 0; wy_sum := 0;
        for p in s .. e loop
            w_sum := w_sum + c_w[p];
            wy_sum := wy_sum + c_w[p] * c_y[p];
        end loop;
        if e > s then -- a group seen with a single version carries no information
            for p in s .. e loop
                i := c_v[p];
                rhs[i] := rhs[i] + c_w[p] * c_y[p] - c_w[p] * wy_sum / w_sum;
                lap[i][i] := lap[i][i] + c_w[p];
                for q in s .. e loop
                    j := c_v[q];
                    lap[i][j] := lap[i][j] - c_w[p] * c_w[q] / w_sum;
                end loop;
            end loop;
        end if;
        s := e + 1;
    end loop;

    -- Groups of versions linked by shared configurations (connected components of L).
    comp := array_fill(0, array[nv]);
    comp_size := '{}';
    for i in 1 .. nv loop
        if comp[i] = 0 then
            ncomp := ncomp + 1;
            comp_size[ncomp] := 0;
            comp[i] := ncomp;
            stack := array[i];
            while coalesce(array_length(stack, 1), 0) > 0 loop
                k := stack[array_length(stack, 1)];
                stack := stack[1 : array_length(stack, 1) - 1];
                comp_size[ncomp] := comp_size[ncomp] + 1;
                for j in 1 .. nv loop
                    if j <> k and comp[j] = 0 and lap[k][j] <> 0 then
                        comp[j] := ncomp;
                        stack := stack || j;
                    end if;
                end loop;
            end loop;
        end if;
    end loop;
    -- The largest group (the earliest, on a tie: components are numbered in version order).
    main := 1;
    for k in 2 .. ncomp loop
        if comp_size[k] > comp_size[main] then
            main := k;
        end if;
    end loop;
    for i in 1 .. nv loop
        if comp[i] = main then
            ref := i;
            exit;
        end if;
    end loop;

    -- Solve L a = r on the main group, with a[ref] = 0.
    a := array_fill(0::double precision, array[nv]);
    idx := '{}';
    for i in 1 .. nv loop
        if comp[i] = main and i <> ref then
            idx := idx || i;
        end if;
    end loop;
    m := coalesce(array_length(idx, 1), 0);
    if m > 0 then
        mat := array_fill(0::double precision, array[m, m]);
        vec := array_fill(0::double precision, array[m]);
        for p in 1 .. m loop
            vec[p] := rhs[idx[p]];
            for q in 1 .. m loop
                mat[p][q] := lap[idx[p]][idx[q]];
            end loop;
        end loop;
        for k in 1 .. m loop -- elimination with partial pivoting
            p := k;
            for i in k + 1 .. m loop
                if abs(mat[i][k]) > abs(mat[p][k]) then
                    p := i;
                end if;
            end loop;
            if p <> k then
                for j in 1 .. m loop
                    tmp := mat[k][j]; mat[k][j] := mat[p][j]; mat[p][j] := tmp;
                end loop;
                tmp := vec[k]; vec[k] := vec[p]; vec[p] := tmp;
            end if;
            for i in k + 1 .. m loop
                f := mat[i][k] / mat[k][k];
                if f <> 0 then
                    for j in k .. m loop
                        mat[i][j] := mat[i][j] - f * mat[k][j];
                    end loop;
                    vec[i] := vec[i] - f * vec[k];
                end if;
            end loop;
        end loop;
        for k in reverse m .. 1 loop
            tmp := vec[k];
            for j in k + 1 .. m loop
                tmp := tmp - mat[k][j] * vec[j];
            end loop;
            vec[k] := tmp / mat[k][k];
        end loop;
        for p in 1 .. m loop
            a[idx[p]] := vec[p];
        end loop;
    end if;

    for i in 1 .. nv loop
        "time" := v_time[i];
        build := v_build[i];
        app_version := v_version[i];
        configurations := v_cfg[i];
        comparable := comp[i] = main;
        speed_index := case when comparable then 100 * exp(-a[i]) end;
        return next;
    end loop;
end
$$;

revoke all on function speed_index(text[], text[], text[], timestamptz, timestamptz) from public;
do $$
begin
    if exists (select from pg_roles where rolname = 'grafana_reader') then
        grant execute on function speed_index(text[], text[], text[], timestamptz, timestamptz) to grafana_reader;
    end if;
end
$$;
