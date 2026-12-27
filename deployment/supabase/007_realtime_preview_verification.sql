-- Rollback-only realtime, quota and tenant-scope verification. Run only on a
-- dedicated unused preview database AFTER 001,003,004,006. No provider calls.
begin;
set local aariv.test_user_a='REPLACE_WITH_TEST_AUTH_UUID_A';
set local aariv.test_user_b='REPLACE_WITH_TEST_AUTH_UUID_B';
do $$
declare a uuid:=current_setting('aariv.test_user_a')::uuid;b uuid:=current_setting('aariv.test_user_b')::uuid;
 id1 uuid:=gen_random_uuid();id2 uuid:=gen_random_uuid();h1 text:=repeat('1',64);h2 text:=repeat('2',64);
begin
 if a=b or not exists(select 1 from auth.users where id=a) or not exists(select 1 from auth.users where id=b) then raise exception 'Two synthetic accounts required';end if;
 if exists(select 1 from public.aariv_members where user_id not in(a,b)) or exists(select 1 from public.aariv_workspaces) or exists(select 1 from public.aariv_daily_usage where reserved_count>0) or exists(select 1 from public.aariv_realtime_sessions) then raise exception 'Use unused dedicated preview DB';end if;
 if has_table_privilege('authenticated','public.aariv_realtime_sessions','SELECT') or has_function_privilege('anon','public.aariv_realtime_start(text,text,integer,integer,integer)','EXECUTE') or has_function_privilege('authenticated','public.aariv_realtime_status(uuid)','EXECUTE') then raise exception 'Unsafe client grant';end if;
 insert into public.aariv_members(user_id,enabled,paid_enabled) values(a,true,true),(b,true,true) on conflict(user_id) do update set enabled=true,paid_enabled=true;
 update public.aariv_control set stopped=false,global_daily_limit=1,user_daily_limit=1 where id=1;
 if not public.aariv_realtime_arm(a,id1,h1,'te-IN',8) then raise exception 'Arm failed';end if;
 if public.aariv_realtime_status(b)->>'status'<>'idle' or public.aariv_realtime_cancel(b,id1) then raise exception 'Owner scope breached';end if;
 if public.aariv_realtime_start(h1,'en-IN',8,1,1)->>'status'<>'denied' then raise exception 'Language scope breached';end if;
 if public.aariv_realtime_start(h1,'te-IN',8,1,1)->>'status'<>'started' then raise exception 'Quota admission failed';end if;
 if public.aariv_realtime_start(h1,'te-IN',8,1,1)->>'status'<>'denied' then raise exception 'Grant replay';end if;
 update public.aariv_realtime_sessions set updated_at=now()-interval '1 second' where user_id=a;
 if public.aariv_realtime_event(h1,id1,1,'listening','synthetic','')->>'status'<>'accepted' then raise exception 'Partial failed';end if;
 if public.aariv_realtime_status(a)->>'partial'<>'synthetic' or public.aariv_realtime_status(b)->>'partial' is not null then raise exception 'Partial scope failed';end if;
 if not public.aariv_realtime_cancel(a,id1) then raise exception 'Cancel failed';end if;
 if public.aariv_realtime_event(h1,id1,2,'ready','','late')->>'status'<>'stop' or public.aariv_realtime_status(a)->>'partial'<>'' then raise exception 'Late final or uncleared partial';end if;
 if not public.aariv_realtime_arm(b,id2,h2,'hi-IN',8) then raise exception 'Second user arm failed';end if;
 if public.aariv_realtime_start(h2,'hi-IN',8,1,1)->>'status'<>'quota' then raise exception 'Global cap bypass';end if;
 update public.aariv_realtime_sessions set expires_at=now()-interval '1 second';
 if public.aariv_realtime_purge_expired()<>2 then raise exception 'Purge failed';end if;
 raise notice 'PASS: realtime private grants, replay, tenant isolation, cancellation, durable quota and expiry; rollback.';
end $$;
rollback;
