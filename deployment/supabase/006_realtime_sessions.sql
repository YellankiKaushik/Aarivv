-- Apply after 004. Private, single-turn realtime admission and status channel.
-- No provider keys/audio stored. One explicit arm, one atomic quota reservation.
begin;
create table if not exists public.aariv_realtime_sessions(
 user_id uuid primary key references public.aariv_members(user_id) on delete cascade,
 session_id uuid unique not null, token_hash text unique not null check(token_hash ~ '^[a-f0-9]{64}$'),
 lang text not null check(lang in ('en-IN','hi-IN','te-IN')), seconds integer not null check(seconds between 1 and 20),
 status text not null check(status in ('armed','listening','ready','cancelled','failed')),
 sequence integer not null default 0 check(sequence between 0 and 120),
 partial text not null default '' check(char_length(partial)<=12000), final text not null default '' check(char_length(final)<=12000),
 expires_at timestamptz not null, updated_at timestamptz not null default now()
);
alter table public.aariv_realtime_sessions enable row level security;
revoke all on public.aariv_realtime_sessions from public,anon,authenticated;
grant all on public.aariv_realtime_sessions to service_role;

create or replace function public.aariv_realtime_arm(p_user uuid,p_id uuid,p_hash text,p_lang text,p_seconds integer)
returns boolean language plpgsql set search_path=public,pg_temp as $$
begin
 perform 1 from aariv_members where user_id=p_user and enabled and paid_enabled for update;
 if not found or (select stopped from aariv_control where id=1) then return false;end if;
 if exists(select 1 from aariv_realtime_sessions where user_id=p_user and expires_at>now() and status in ('armed','listening')) or exists(select 1 from aariv_leases where user_id=p_user and expires_at>now()) then return false;end if;
 insert into aariv_realtime_sessions(user_id,session_id,token_hash,lang,seconds,status,expires_at) values(p_user,p_id,p_hash,p_lang,p_seconds,'armed',now()+interval '4 minutes')
 on conflict(user_id) do update set session_id=excluded.session_id,token_hash=excluded.token_hash,lang=excluded.lang,seconds=excluded.seconds,status='armed',sequence=0,partial='',final='',expires_at=excluded.expires_at,updated_at=now();
 return true;
end $$;
create or replace function public.aariv_realtime_start(p_hash text,p_lang text,p_seconds integer,p_global integer,p_limit integer)
returns jsonb language plpgsql set search_path=public,pg_temp as $$
declare u uuid; g aariv_realtime_sessions%rowtype; a jsonb;
begin
 select user_id into u from aariv_realtime_sessions where token_hash=p_hash;
 perform 1 from aariv_members where user_id=u and enabled and paid_enabled for update;
 if not found then return jsonb_build_object('status','denied');end if;
 select * into g from aariv_realtime_sessions where user_id=u and token_hash=p_hash and status='armed' and expires_at>now() and lang=p_lang and seconds=p_seconds for update;
 if not found then return jsonb_build_object('status','denied');end if;
 a:=aariv_begin(u,g.session_id,'/api/realtime/start');
 if a->>'status'<>'admitted' then return a;end if;
 a:=aariv_reserve(u,g.session_id,p_global,p_limit);
 if a->>'status'<>'reserved' then
  update aariv_requests set finished_at=now(),status='denied' where user_id=u and request_id=g.session_id;
  delete from aariv_leases where user_id=u and request_id=g.session_id;
  update aariv_realtime_sessions set status='failed',updated_at=now() where user_id=u;
  return a;
 end if;
 update aariv_realtime_sessions set status='listening',expires_at=now()+interval '50 seconds',updated_at=now() where user_id=u;
 return jsonb_build_object('status','started','id',g.session_id,'seconds',g.seconds);
end $$;

create or replace function public.aariv_realtime_event(p_hash text,p_id uuid,p_seq integer,p_status text,p_partial text,p_final text)
returns jsonb language plpgsql set search_path=public,pg_temp as $$
declare u uuid; g aariv_realtime_sessions%rowtype;
begin
 select user_id into u from aariv_realtime_sessions where token_hash=p_hash and session_id=p_id;
 perform 1 from aariv_members where user_id=u for update;
 if not found then return jsonb_build_object('status','stop');end if;
 select * into g from aariv_realtime_sessions where user_id=u and session_id=p_id and token_hash=p_hash for update;
 if not found then return jsonb_build_object('status','stop');end if;
 if g.status<>'listening' or g.expires_at<=now() or not exists(select 1 from aariv_members where user_id=u and enabled and paid_enabled) or (select stopped from aariv_control where id=1) then
  if g.status='listening' then update aariv_realtime_sessions set status='cancelled',partial='',final='',updated_at=now() where user_id=u;end if;
  return jsonb_build_object('status','stop');
 end if;
 if p_seq<>g.sequence+1 or p_seq>120 or p_status not in ('listening','ready','cancelled','failed') or char_length(p_partial)>12000 or char_length(p_final)>12000 or (p_status='ready' and length(trim(p_final))=0) or (p_status<>'ready' and p_final<>'') then return jsonb_build_object('status','stop');end if;
 if p_status='listening' and now()-g.updated_at<interval '200 milliseconds' then return jsonb_build_object('status','slow');end if;
 update aariv_realtime_sessions set sequence=p_seq,status=p_status,partial=case when p_status='listening' then p_partial else '' end,final=case when p_status='ready' then p_final else '' end,updated_at=now(),expires_at=case when p_status='listening' then expires_at else now()+interval '5 minutes' end where user_id=u;
 if p_status<>'listening' then
  update aariv_requests set finished_at=now(),status=case when p_status='ready' then 'realtime_ready' else 'realtime_'||p_status end where user_id=u and request_id=p_id and finished_at is null;
  delete from aariv_leases where user_id=u and request_id=p_id;
 end if;
 return jsonb_build_object('status','accepted');
end $$;
create or replace function public.aariv_realtime_status(p_user uuid)
returns jsonb language sql stable set search_path=public,pg_temp as $$
 select coalesce((select jsonb_build_object('id',session_id,'status',case when expires_at<=now() then 'expired' else status end,'partial',case when expires_at>now() and status='listening' then partial else '' end,'final',case when expires_at>now() and status='ready' then final else '' end) from aariv_realtime_sessions where user_id=p_user and exists(select 1 from aariv_members where user_id=p_user and enabled)),jsonb_build_object('status','idle'))
$$;
create or replace function public.aariv_realtime_cancel(p_user uuid,p_id uuid)
returns boolean language plpgsql set search_path=public,pg_temp as $$
declare g uuid;
begin
 perform 1 from aariv_members where user_id=p_user for update;
 if not found then return false;end if;
 update aariv_realtime_sessions set status='cancelled',partial='',final='',updated_at=now(),expires_at=now()+interval '1 minute' where user_id=p_user and (p_id is null or session_id=p_id) returning session_id into g;
 -- Do not release an in-flight reservation/lease on browser cancel. The
 -- separate worker notices revoke on its next heartbeat; lease expires safely.
 if g is null then return false;end if;
 update aariv_requests set finished_at=now(),status='realtime_cancelled' where user_id=p_user and request_id=g and finished_at is null;
 return true;
end $$;
-- Expired transcript payloads can be purged without restoring any quota.
create or replace function public.aariv_realtime_purge_expired()
returns integer language plpgsql set search_path=public,pg_temp as $$
declare n integer;
begin
 delete from aariv_realtime_sessions where expires_at<=now();
 get diagnostics n=row_count;return n;
end $$;
do $$ declare f regprocedure; begin
 foreach f in array array['public.aariv_realtime_arm(uuid,uuid,text,text,integer)'::regprocedure,'public.aariv_realtime_start(text,text,integer,integer,integer)'::regprocedure,'public.aariv_realtime_event(text,uuid,integer,text,text,text)'::regprocedure,'public.aariv_realtime_status(uuid)'::regprocedure,'public.aariv_realtime_cancel(uuid,uuid)'::regprocedure,'public.aariv_realtime_purge_expired()'::regprocedure] loop
 execute format('revoke all on function %s from public,anon,authenticated',f);
 execute format('grant execute on function %s to service_role',f);
 end loop;
end $$;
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
 if p_reset then delete from aariv_realtime_sessions where user_id=p_user; delete from aariv_jobs where user_id=p_user; delete from aariv_worker_grants where user_id=p_user; update aariv_family_shares set payload=null,revoked_at=coalesce(revoked_at,now()) where (sender=p_user or recipient=p_user) and revoked_at is null; end if;
 return jsonb_build_object('status','saved','version',v);
end $$;
commit;
