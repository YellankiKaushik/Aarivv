-- Run on the same unused protected preview DB as 002, after migrations 001,003,004.
-- Replace test identity placeholders privately. No remote calls; all changes rollback.
begin;
set local aariv.test_user_a = 'REPLACE_WITH_TEST_AUTH_UUID_A';
set local aariv.test_user_b = 'REPLACE_WITH_TEST_AUTH_UUID_B';
do $$
declare a uuid:=current_setting('aariv.test_user_a')::uuid; b uuid:=current_setting('aariv.test_user_b')::uuid;
 share_id uuid:=gen_random_uuid(); share_id2 uuid:=gen_random_uuid(); digest text:=repeat('e',64);
 payload jsonb:='{"format":"aariv-share-v1","tasks":[{"title":"Synthetic task"}]}';
begin
 if a=b or not exists(select 1 from auth.users where id=a) or not exists(select 1 from auth.users where id=b) then raise exception 'Two synthetic identities required';end if;
 if exists(select 1 from public.aariv_workspaces) or exists(select 1 from public.aariv_members where user_id not in (a,b)) then raise exception 'Use an unused dedicated preview database';end if;
 if has_table_privilege('authenticated','public.aariv_family_shares','SELECT') or has_function_privilege('authenticated','public.aariv_family_get(uuid,uuid)','EXECUTE') or has_function_privilege('anon','public.aariv_rag_receipts(uuid)','EXECUTE') then raise exception 'Unsafe direct client grant';end if;
 insert into public.aariv_members(user_id,enabled,external_enabled) values(a,true,true),(b,true,true) on conflict(user_id) do update set enabled=true,external_enabled=true;
 if (public.aariv_state_save(a,0,'{"synthetic":"A"}',false)->>'status')<>'saved' then raise exception 'Workspace create failed';end if;
 if not public.aariv_family_create(a,b,share_id,1,payload) then raise exception 'Family share create failed';end if;
 if public.aariv_family_get(a,share_id) is not null or public.aariv_family_get(b,share_id) is distinct from payload then raise exception 'Recipient scope failed';end if;
 if not public.aariv_family_revoke(a,share_id) or public.aariv_family_get(b,share_id) is not null then raise exception 'Family revocation failed';end if;
 if not public.aariv_family_create(a,b,share_id2,1,payload) then raise exception 'Second share create failed';end if;
 if (public.aariv_state_save(a,1,'{}',true)->>'status')<>'saved' or public.aariv_family_get(b,share_id2) is not null then raise exception 'Privacy reset did not revoke';end if;
 if (public.aariv_external_claim(a,digest,'ragflow-upload')->>'status')<>'reserved' then raise exception 'RAG reservation failed';end if;
 if not public.aariv_external_finish(a,digest,repeat('f',64)||':synthetic') then raise exception 'RAG receipt failed';end if;
 if jsonb_array_length(public.aariv_rag_receipts(a))<>1 or jsonb_array_length(public.aariv_rag_receipts(b))<>0 then raise exception 'RAG owner scope failed';end if;
 if (public.aariv_external_claim(a,digest,'ragflow-upload')->>'status')<>'created' then raise exception 'RAG replay failed';end if;
 raise notice 'PASS: new migration grants, owner-scoped receipts and revoked family payloads. Rolling back.';
end $$;
rollback;
