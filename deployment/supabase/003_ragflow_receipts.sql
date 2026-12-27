-- Apply after 001, on the selected protected database. No account or schema provisioned by tests.
begin;
alter table public.aariv_external_receipts drop constraint if exists aariv_external_receipts_service_check;
alter table public.aariv_external_receipts add constraint aariv_external_receipts_service_check check(service in ('notion','calendar','ragflow-upload','ragflow-parse','ragflow-delete'));
create or replace function public.aariv_rag_receipts(p_user uuid)
returns jsonb language sql stable set search_path=public,pg_temp as $$
 select coalesce(jsonb_agg(jsonb_build_object('digest',r.digest,'service',r.service,'status',r.status,'externalId',r.external_id)),'[]'::jsonb)
 from (select u.* from aariv_external_receipts u where u.user_id=p_user and u.service='ragflow-upload' and u.status='created' and not exists(select 1 from aariv_external_receipts d where d.user_id=p_user and d.service='ragflow-delete' and d.status='created' and d.external_id=u.external_id) and exists(select 1 from aariv_members where user_id=p_user and enabled and external_enabled) order by u.created_at desc limit 1000) r;
$$;
revoke all on function public.aariv_rag_receipts(uuid) from public,anon,authenticated;
grant execute on function public.aariv_rag_receipts(uuid) to service_role;
commit;
