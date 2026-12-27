-- Hosted, recipient-specific task shares. No direct browser access or directory.
begin;
create table if not exists public.aariv_family_shares (
 id uuid primary key,
 sender uuid not null references public.aariv_members(user_id) on delete cascade,
 recipient uuid not null references public.aariv_members(user_id) on delete cascade,
 payload jsonb,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '7 days',
 revoked_at timestamptz,
 check(sender<>recipient),
 check(payload is null or (jsonb_typeof(payload)='object' and octet_length(payload::text)<=20000))
);
alter table public.aariv_family_shares enable row level security;
revoke all on table public.aariv_family_shares from public,anon,authenticated;
grant all on table public.aariv_family_shares to service_role;
create index if not exists aariv_family_recipient on public.aariv_family_shares(recipient,created_at desc);
create index if not exists aariv_family_sender on public.aariv_family_shares(sender,created_at desc);
create or replace function public.aariv_family_create(p_user uuid,p_recipient uuid,p_id uuid,p_version integer,p_payload jsonb)
returns boolean language plpgsql set search_path=public,pg_temp as $$
begin
 if p_recipient=p_user or not exists(select 1 from aariv_members where user_id=p_user and enabled) or not exists(select 1 from aariv_members where user_id=p_recipient and enabled) then return false; end if;
 -- Lock the sender's workspace so approval binds to the revision reviewed.
 perform 1 from aariv_workspaces where user_id=p_user and version=p_version for update;
 if not found then return false; end if;
 if exists(select 1 from aariv_family_shares where id=p_id and sender=p_user and recipient=p_recipient and payload=p_payload and revoked_at is null and expires_at>now()) then return true;end if;
 if (select count(*) from aariv_family_shares where sender=p_user and created_at>now()-interval '1 day')>=20 then return false;end if;
 insert into aariv_family_shares(id,sender,recipient,payload) values(p_id,p_user,p_recipient,p_payload) on conflict do nothing;
 return found;
end $$;
create or replace function public.aariv_family_list(p_user uuid)
returns jsonb language plpgsql set search_path=public,pg_temp as $$
begin
 update aariv_family_shares set payload=null where (sender=p_user or recipient=p_user) and expires_at<=now() and payload is not null;
 return (select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'direction',case when s.sender=p_user then 'sent' else 'received' end,'payload',s.payload,'expiresAt',s.expires_at)),'[]'::jsonb)
 from (select * from aariv_family_shares where (sender=p_user or recipient=p_user) and revoked_at is null and expires_at>now() and payload is not null and exists(select 1 from aariv_members where user_id=p_user and enabled) and exists(select 1 from aariv_members where user_id=sender and enabled) and exists(select 1 from aariv_members where user_id=recipient and enabled) order by created_at desc limit 100) s);
end $$;
create or replace function public.aariv_family_revoke(p_user uuid,p_id uuid)
returns boolean language plpgsql set search_path=public,pg_temp as $$
begin
 update aariv_family_shares set payload=null,revoked_at=coalesce(revoked_at,now()) where id=p_id and (sender=p_user or recipient=p_user) and exists(select 1 from aariv_members where user_id=p_user and enabled);
 return found;
end $$;
create or replace function public.aariv_family_get(p_user uuid,p_id uuid)
returns jsonb language sql stable set search_path=public,pg_temp as $$
 select payload from aariv_family_shares where id=p_id and recipient=p_user and revoked_at is null and expires_at>now() and exists(select 1 from aariv_members where user_id=p_user and enabled) and exists(select 1 from aariv_members where user_id=sender and enabled);
$$;
-- Operator maintenance: run periodically using the private database console.
create or replace function public.aariv_family_purge_expired()
returns integer language plpgsql set search_path=public,pg_temp as $$
declare n integer;
begin
 update aariv_family_shares set payload=null where expires_at<=now() and payload is not null;
 get diagnostics n=row_count;
 return n;
end $$;
revoke all on function public.aariv_family_purge_expired() from public,anon,authenticated;
grant execute on function public.aariv_family_purge_expired() to service_role;
revoke all on function public.aariv_family_create(uuid,uuid,uuid,integer,jsonb),public.aariv_family_list(uuid),public.aariv_family_revoke(uuid,uuid),public.aariv_family_get(uuid,uuid) from public,anon,authenticated;
grant execute on function public.aariv_family_create(uuid,uuid,uuid,integer,jsonb),public.aariv_family_list(uuid),public.aariv_family_revoke(uuid,uuid),public.aariv_family_get(uuid,uuid) to service_role;
-- Replace existing state-save RPC with atomic privacy clearing of hosted shares.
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
 if p_reset then delete from aariv_jobs where user_id=p_user; delete from aariv_worker_grants where user_id=p_user; update aariv_family_shares set payload=null,revoked_at=coalesce(revoked_at,now()) where (sender=p_user or recipient=p_user) and revoked_at is null; end if;
 return jsonb_build_object('status','saved','version',v);
end $$;
commit;
