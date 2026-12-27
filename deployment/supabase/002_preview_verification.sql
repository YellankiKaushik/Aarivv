-- Run ONLY on a new dedicated preview database, never a production database
-- with active members. Requires two already-created synthetic Auth users.
-- Replace the two UUID placeholders privately. Entire inspection is rolled back.
-- This performs no Sarvam calls and no external writes.
begin;
set local aariv.test_user_a = 'REPLACE_WITH_TEST_AUTH_UUID_A';
set local aariv.test_user_b = 'REPLACE_WITH_TEST_AUTH_UUID_B';
do $$
declare a uuid:=current_setting('aariv.test_user_a')::uuid; b uuid:=current_setting('aariv.test_user_b')::uuid;
 r jsonb; id1 uuid:=gen_random_uuid(); id2 uuid:=gen_random_uuid(); day_ist date:=(now() at time zone 'Asia/Kolkata')::date;
begin
 if a=b or not exists(select 1 from auth.users where id=a) or not exists(select 1 from auth.users where id=b) then raise exception 'Two distinct pre-created test accounts required'; end if;
 if exists(select 1 from public.aariv_members where user_id not in (a,b)) or exists(select 1 from public.aariv_daily_usage where day=day_ist and reserved_count>0) then raise exception 'Use an unused dedicated preview database'; end if;
 if has_table_privilege('anon','public.aariv_workspaces','SELECT') or has_table_privilege('authenticated','public.aariv_workspaces','SELECT') or has_function_privilege('anon','public.aariv_reserve(uuid,uuid,integer,integer)','EXECUTE') or has_function_privilege('authenticated','public.aariv_state_read(uuid)','EXECUTE') then raise exception 'Unsafe direct client grant'; end if;
 insert into public.aariv_members(user_id,enabled,paid_enabled) values(a,true,true),(b,true,true) on conflict(user_id) do update set enabled=true,paid_enabled=true;
 if not public.aariv_open_session(a,repeat('a',64),now()+interval '10 minutes') then raise exception 'Session open failed'; end if;
 if public.aariv_member(b,repeat('a',64))<>'null'::jsonb then raise exception 'Cross-member session accepted'; end if;
 if (public.aariv_state_save(a,0,'{"synthetic":"A"}'::jsonb,false)->>'status')<>'saved' then raise exception 'State creation failed'; end if;
 if (public.aariv_state_read(b)->>'version')<>'0' then raise exception 'Cross-member state leak'; end if;
 if (public.aariv_state_save(a,0,'{"synthetic":"stale"}'::jsonb,false)->>'status')<>'conflict' then raise exception 'CAS failed'; end if;
 update public.aariv_control set stopped=false,global_daily_limit=1,user_daily_limit=1 where id=1;
 if (public.aariv_begin(a,id1,'/api/models/catalog')->>'status')<>'admitted' then raise exception 'Begin failed'; end if;
 if (public.aariv_reserve(a,id1,1,1)->>'status')<>'reserved' then raise exception 'Reservation failed'; end if;
 if (public.aariv_reserve(a,id1,1,1)->>'status')<>'duplicate' then raise exception 'Duplicate reservation permitted'; end if;
 if not public.aariv_finish(a,id1,'fixture','[]','{}') then raise exception 'Finish failed'; end if;
 if (public.aariv_begin(a,id1,'/api/models/catalog')->>'status')<>'duplicate' then raise exception 'Replay accepted'; end if;
 if (public.aariv_begin(b,id2,'/api/models/catalog')->>'status')<>'admitted' then raise exception 'Second user begin failed'; end if;
 if (public.aariv_reserve(b,id2,1,1)->>'status')<>'quota' then raise exception 'Global cap bypass'; end if;
 if not public.aariv_finish(b,id2,'quota','[]','{}') then raise exception 'Finish quota denied failed'; end if;
 perform public.aariv_stop_billing();
 if not (public.aariv_usage(a)->>'stopped')::boolean then raise exception 'Kill switch failed'; end if;
 perform public.aariv_close_session(a,repeat('a',64));
 if public.aariv_member(a,repeat('a',64))<>'null'::jsonb then raise exception 'Logout did not revoke session'; end if;
 raise notice 'PASS: RLS grants, member scoping, state CAS, global quota, duplicate and kill switch. Rolling back test transaction.';
end $$;
rollback;
