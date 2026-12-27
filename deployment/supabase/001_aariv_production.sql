-- Aariv's private production database. Run once in a dedicated Supabase project.
-- No application table is exposed to anon/authenticated clients. Only the
-- server-side service role may use these tables and RPCs. No seed users/secrets.
begin;
create table if not exists public.aariv_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default false,
  paid_enabled boolean not null default false,
  external_enabled boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.aariv_sessions (
  token_hash text primary key check (length(token_hash)=64),
  user_id uuid not null references public.aariv_members(user_id) on delete cascade,
  expires_at timestamptz not null
);
create table if not exists public.aariv_workspaces (
  user_id uuid primary key references public.aariv_members(user_id) on delete cascade,
  version integer not null default 1 check(version>0),
  snapshot jsonb not null check(jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=1000000),
  updated_at timestamptz not null default now()
);
create table if not exists public.aariv_control (
  id integer primary key check(id=1),
  stopped boolean not null default true,
  global_daily_limit integer not null default 6 check(global_daily_limit between 1 and 30),
  user_daily_limit integer not null default 4 check(user_daily_limit between 1 and 10),
  changed_at timestamptz not null default now()
);
insert into public.aariv_control(id) values(1) on conflict do nothing;
-- Global totals survive account deletion, so deleting an account cannot
-- replenish the platform's authorized daily request budget.
create table if not exists public.aariv_daily_usage (
  day date primary key,
  reserved_count integer not null default 0 check(reserved_count>=0)
);
create table if not exists public.aariv_requests (
  user_id uuid not null references public.aariv_members(user_id) on delete cascade,
  request_id uuid not null,
  route text not null check(length(route)<=100),
  created_at timestamptz not null default now(),
  reserved_at timestamptz,
  finished_at timestamptz,
  status text not null default 'admitted',
  trace jsonb not null default '[]'::jsonb check(octet_length(trace::text)<=16000),
  primary key(user_id,request_id)
);
create index if not exists aariv_requests_created_idx on public.aariv_requests(user_id,created_at desc);
create index if not exists aariv_requests_reserved_idx on public.aariv_requests(reserved_at) where reserved_at is not null;
create table if not exists public.aariv_leases (
  user_id uuid primary key references public.aariv_members(user_id) on delete cascade,
  request_id uuid not null,
  expires_at timestamptz not null
);
create table if not exists public.aariv_jobs (
  user_id uuid primary key references public.aariv_members(user_id) on delete cascade,
  jobs jsonb not null default '{}'::jsonb check(octet_length(jobs::text)<=200000)
);
create table if not exists public.aariv_login_rate (
  bucket text primary key,
  minute timestamptz not null,
  count integer not null
);
create table if not exists public.aariv_external_receipts (
  user_id uuid not null references public.aariv_members(user_id) on delete cascade,
  digest text not null check(length(digest)=64),
  service text not null check(service in ('notion','calendar')),
  status text not null default 'reserved' check(status in ('reserved','created')),
  external_id text,
  created_at timestamptz not null default now(),
  primary key(user_id,digest)
);
create table if not exists public.aariv_worker_grants (
  user_id uuid primary key references public.aariv_members(user_id) on delete cascade,
  token_hash text unique not null check(length(token_hash)=64),
  kind text not null check(kind in ('voice','browser')),
  lang text not null check(lang in ('en-IN','hi-IN','te-IN')),
  speak boolean not null default false,
  step integer not null default 0,
  expires_at timestamptz not null
);

-- Auth is verified against Supabase Auth AND a revocable private session row.
create or replace function public.aariv_open_session(p_user uuid,p_hash text,p_expires timestamptz)
returns boolean language plpgsql set search_path=public,pg_temp as $$
begin
  if not exists(select 1 from aariv_members where user_id=p_user and enabled) or p_expires<=now() or p_expires>now()+interval '1 hour' then return false; end if;
  delete from aariv_sessions where user_id=p_user and expires_at<=now();
  insert into aariv_sessions(token_hash,user_id,expires_at) values(p_hash,p_user,p_expires) on conflict(token_hash) do update set expires_at=excluded.expires_at where aariv_sessions.user_id=excluded.user_id;
  return found;
end $$;
create or replace function public.aariv_member(p_user uuid,p_hash text)
returns jsonb language sql stable set search_path=public,pg_temp as $$
 select coalesce((select jsonb_build_object('enabled',m.enabled,'paid',m.paid_enabled,'external',m.external_enabled)
 from aariv_members m join aariv_sessions s using(user_id) where m.user_id=p_user and m.enabled and s.token_hash=p_hash and s.expires_at>now()),'null'::jsonb)
$$;
create or replace function public.aariv_close_session(p_user uuid,p_hash text)
returns void language sql set search_path=public,pg_temp as $$ delete from aariv_sessions where user_id=p_user and token_hash=p_hash $$;

-- Global and per-identifier login limit. Identifier is a server-side HMAC, not email.
create or replace function public.aariv_login_admit(p_bucket text)
returns boolean language plpgsql set search_path=public,pg_temp as $$
declare m timestamptz:=date_trunc('minute',now()); n integer; u integer;
begin
 if p_bucket !~ '^[a-f0-9]{64}$' then return false; end if;
 insert into aariv_login_rate values('global',m,1) on conflict(bucket) do update set count=case when aariv_login_rate.minute=m then aariv_login_rate.count+1 else 1 end,minute=m returning count into n;
 if n>30 then return false; end if;
 insert into aariv_login_rate values(p_bucket,m,1) on conflict(bucket) do update set count=case when aariv_login_rate.minute=m then aariv_login_rate.count+1 else 1 end,minute=m returning count into u;
 -- Bound old identifiers; no credentials/raw emails stored.
 delete from aariv_login_rate where minute < m-interval '10 minutes';
 return u<=5;
end $$;

create or replace function public.aariv_state_read(p_user uuid)
returns jsonb language sql stable set search_path=public,pg_temp as $$
 select coalesce((select jsonb_build_object('version',version,'snapshot',snapshot) from aariv_workspaces where user_id=p_user),jsonb_build_object('version',0,'snapshot',null))
$$;
create or replace function public.aariv_state_save(p_user uuid,p_version integer,p_snapshot jsonb,p_reset boolean default false)
returns jsonb language plpgsql set search_path=public,pg_temp as $$
declare v integer;
begin
 perform 1 from aariv_members where user_id=p_user and enabled for update;
 if not found then return jsonb_build_object('status','denied'); end if;
 if p_version<0 or jsonb_typeof(p_snapshot)<>'object' or octet_length(p_snapshot::text)>1000000 then return jsonb_build_object('status','invalid'); end if;
 if exists(select 1 from aariv_leases where user_id=p_user and expires_at>now()) then return jsonb_build_object('status','busy'); end if;
 if p_version=0 then
   insert into aariv_workspaces(user_id,snapshot) values(p_user,p_snapshot) on conflict do nothing returning version into v;
 else
   update aariv_workspaces set snapshot=p_snapshot,version=version+1,updated_at=now() where user_id=p_user and version=p_version returning version into v;
 end if;
 if v is null then return jsonb_build_object('status','conflict'); end if;
 if p_reset then delete from aariv_jobs where user_id=p_user; delete from aariv_worker_grants where user_id=p_user; end if;
 return jsonb_build_object('status','saved','version',v);
end $$;

-- Request idempotency, per-user rate admission and single-flight lease. The
-- lease outlives the 60-second function deadline. A crash cannot issue retries
-- under the same request ID; an uncertain request remains recorded.
create or replace function public.aariv_begin(p_user uuid,p_id uuid,p_route text)
returns jsonb language plpgsql set search_path=public,pg_temp as $$
begin
 perform 1 from aariv_members where user_id=p_user and enabled for update;
 if not found then return jsonb_build_object('status','denied'); end if;
 if exists(select 1 from aariv_requests where user_id=p_user and request_id=p_id) then return jsonb_build_object('status','duplicate'); end if;
 if (select count(*) from aariv_requests where user_id=p_user and created_at>now()-interval '1 minute')>=15 then return jsonb_build_object('status','rate'); end if;
 if exists(select 1 from aariv_leases where user_id=p_user and expires_at>now()) then return jsonb_build_object('status','busy'); end if;
 insert into aariv_requests(user_id,request_id,route) values(p_user,p_id,p_route);
 insert into aariv_leases(user_id,request_id,expires_at) values(p_user,p_id,now()+interval '2 minutes') on conflict(user_id) do update set request_id=excluded.request_id,expires_at=excluded.expires_at;
 return jsonb_build_object('status','admitted','jobs',coalesce((select jobs from aariv_jobs where user_id=p_user),'{}'::jsonb));
end $$;

-- Atomic global quota and per-user quota. This row lock serializes reservation
-- across ALL functions/instances; flags, limits and usage are database durable.
create or replace function public.aariv_reserve(p_user uuid,p_id uuid,p_global_limit integer,p_user_limit integer)
returns jsonb language plpgsql set search_path=public,pg_temp as $$
declare c aariv_control%rowtype; ist_day date:=(now() at time zone 'Asia/Kolkata')::date; d timestamptz:=date_trunc('day',now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'; g integer; u integer;
begin
 select * into c from aariv_control where id=1 for update;
 if c.stopped or not exists(select 1 from aariv_members where user_id=p_user and enabled and paid_enabled) then return jsonb_build_object('status','disabled'); end if;
 if not exists(select 1 from aariv_leases where user_id=p_user and request_id=p_id and expires_at>now()) then return jsonb_build_object('status','denied'); end if;
 if not exists(select 1 from aariv_requests where user_id=p_user and request_id=p_id and reserved_at is null and finished_at is null) then return jsonb_build_object('status','duplicate'); end if;
 insert into aariv_daily_usage(day,reserved_count) values(ist_day,0) on conflict do nothing;
 select reserved_count into g from aariv_daily_usage where day=ist_day;
 select count(*) into u from aariv_requests where user_id=p_user and reserved_at>=d;
 if g>=least(c.global_daily_limit,p_global_limit) or u>=least(c.user_daily_limit,p_user_limit) then return jsonb_build_object('status','quota'); end if;
 update aariv_requests set reserved_at=now(),status='reserved' where user_id=p_user and request_id=p_id;
 update aariv_daily_usage set reserved_count=reserved_count+1 where day=ist_day;
 return jsonb_build_object('status','reserved','globalUsed',g+1,'userUsed',u+1);
end $$;
create or replace function public.aariv_stop_billing()
returns void language sql set search_path=public,pg_temp as $$ update aariv_control set stopped=true,changed_at=now() where id=1 $$;

create or replace function public.aariv_finish(p_user uuid,p_id uuid,p_status text,p_trace jsonb,p_jobs jsonb)
returns boolean language plpgsql set search_path=public,pg_temp as $$
begin
 perform 1 from aariv_leases where user_id=p_user and request_id=p_id and expires_at>now() for update;
 if not found then return false; end if;
 update aariv_requests set finished_at=now(),status=left(p_status,40),trace=p_trace where user_id=p_user and request_id=p_id and finished_at is null;
 if not found then return false; end if;
 insert into aariv_jobs(user_id,jobs) values(p_user,p_jobs) on conflict(user_id) do update set jobs=excluded.jobs;
 delete from aariv_leases where user_id=p_user and request_id=p_id;
 return true;
end $$;
create or replace function public.aariv_usage(p_user uuid)
returns jsonb language sql stable set search_path=public,pg_temp as $$
 select jsonb_build_object('stopped',c.stopped,'globalLimit',c.global_daily_limit,'userLimit',c.user_daily_limit,
 'globalUsed',coalesce((select reserved_count from aariv_daily_usage where day=(now() at time zone 'Asia/Kolkata')::date),0),
 'userUsed',(select count(*) from aariv_requests where user_id=p_user and reserved_at>=date_trunc('day',now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'),
 'trace',coalesce((select jsonb_agg(value) from (select jsonb_array_elements(trace) value from aariv_requests where user_id=p_user and finished_at is not null order by finished_at desc limit 20) t),'[]'::jsonb)) from aariv_control c where id=1
$$;

-- Durable exact-action reservation for external writes. Never delete uncertain
-- records automatically: the operator must reconcile with the external service.
create or replace function public.aariv_external_claim(p_user uuid,p_digest text,p_service text)
returns jsonb language plpgsql set search_path=public,pg_temp as $$
declare r aariv_external_receipts%rowtype;
begin
 if not exists(select 1 from aariv_members where user_id=p_user and enabled and external_enabled) then return jsonb_build_object('status','denied'); end if;
 insert into aariv_external_receipts(user_id,digest,service) values(p_user,p_digest,p_service) on conflict do nothing returning * into r;
 if found then return jsonb_build_object('status','reserved'); end if;
 select * into r from aariv_external_receipts where user_id=p_user and digest=p_digest;
 return jsonb_build_object('status',case when r.status='created' then 'created' else 'uncertain' end,'externalId',r.external_id);
end $$;
create or replace function public.aariv_external_finish(p_user uuid,p_digest text,p_external_id text)
returns boolean language plpgsql set search_path=public,pg_temp as $$
begin
 update aariv_external_receipts set status='created',external_id=p_external_id where user_id=p_user and digest=p_digest and status='reserved'; return found;
end $$;

-- A user arms a single bounded worker turn. Only the hash persists; the token
-- cannot use ordinary account, storage, billing administration or connector APIs.
create or replace function public.aariv_worker_arm(p_user uuid,p_hash text,p_kind text,p_lang text,p_speak boolean)
returns boolean language plpgsql set search_path=public,pg_temp as $$
begin
 perform 1 from aariv_members where user_id=p_user and enabled and paid_enabled for update;
 if not found or (select stopped from aariv_control where id=1) then return false; end if;
 if p_kind not in ('voice','browser') or p_lang not in ('en-IN','hi-IN','te-IN') or (p_kind='browser' and p_speak) then return false; end if;
 if exists(select 1 from aariv_worker_grants where user_id=p_user and expires_at>now()) then return false; end if;
 insert into aariv_worker_grants(user_id,token_hash,kind,lang,speak,expires_at) values(p_user,p_hash,p_kind,p_lang,p_speak,now()+interval '4 minutes') on conflict(user_id) do update set token_hash=excluded.token_hash,kind=excluded.kind,lang=excluded.lang,speak=excluded.speak,step=0,expires_at=excluded.expires_at;
 return true;
end $$;
create or replace function public.aariv_worker_use(p_hash text,p_operation text,p_lang text)
returns jsonb language plpgsql set search_path=public,pg_temp as $$
declare g aariv_worker_grants%rowtype; expected text;
begin
 select * into g from aariv_worker_grants where token_hash=p_hash and expires_at>now() for update;
 if not found or g.lang<>p_lang or not exists(select 1 from aariv_members where user_id=g.user_id and enabled and paid_enabled) or (select stopped from aariv_control where id=1) then return 'null'::jsonb; end if;
 expected:=case when g.kind='browser' and g.step=0 then 'extract' when g.kind='voice' and g.step=0 then 'transcribe' when g.kind='voice' and g.step=1 then 'extract' when g.kind='voice' and g.step=2 and g.speak then 'speak' else 'finished' end;
 if p_operation<>expected or expected='finished' then return 'null'::jsonb; end if;
 update aariv_worker_grants set step=step+1 where user_id=g.user_id;
 return jsonb_build_object('user',g.user_id,'kind',g.kind,'lang',g.lang,'paid',true,'enabled',true,'external',false);
end $$;
create or replace function public.aariv_worker_revoke(p_user uuid)
returns void language sql set search_path=public,pg_temp as $$ delete from aariv_worker_grants where user_id=p_user $$;

-- Deny direct app-client access, including RPC execution. Supabase service role
-- bypasses RLS intentionally; every server query is scoped to verified user ID.
do $$ declare t text; f record; begin
 foreach t in array array['aariv_members','aariv_sessions','aariv_workspaces','aariv_control','aariv_daily_usage','aariv_requests','aariv_leases','aariv_jobs','aariv_login_rate','aariv_external_receipts','aariv_worker_grants'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on table public.%I from public,anon,authenticated',t);
 execute format('grant all on table public.%I to service_role',t);
 end loop;
 for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and left(p.proname,6)='aariv_' loop
 execute format('revoke all on function %s from public,anon,authenticated',f.signature);
 execute format('grant execute on function %s to service_role',f.signature);
 end loop;
end $$;
commit;
