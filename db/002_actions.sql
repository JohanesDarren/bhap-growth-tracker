begin;
set local search_path=bhap,pg_catalog;
create function action(identity_email text, p jsonb) returns jsonb language plpgsql set search_path=bhap,pg_catalog as $$
<<action>>
declare
 me members; person members; h habits; r rules; day date:=coalesce((p->>'day')::date,today()); nowday date:=today();
 op text:=p->>'op'; firstday date; lastday date; startday date; period text:=p->>'span';
 n int; f int; w int; result jsonb; title text:=trim(p->>'label');
begin
 select * into strict me from members where email=lower(identity_email);
 select * into strict person from members where id=coalesce((p->>'member')::int,me.id);
 if person.id<>me.id and not me.admin then raise exception 'Akses ditolak'; end if;
 if op='state' then
 return jsonb_build_object('me',jsonb_build_object('id',me.id,'name',me.name,'admin',me.admin,'email',me.email),
 'person',person.name,'today',nowday,'day',day,'habits',(select coalesce(jsonb_agg(to_jsonb(hh)||jsonb_build_object(
 'rule',(select to_jsonb(rr) from rules rr where habit=hh.id and effective<=day order by effective desc limit 1),
 'next',(select to_jsonb(rr) from rules rr where habit=hh.id and effective>day order by effective limit 1),
 'entry',(select to_jsonb(e) from entries e where habit=hh.id and e.day=action.day)) order by hh.id),'[]')
 from habits hh where hh.member=person.id),
 'gaps',(select coalesce(jsonb_agg(g order by g.day),'[]') from (
 select nowday-i as day,count(*) missing from generate_series(0,7) i cross join habits hh
 where hh.member=person.id and exists(select from rules where habit=hh.id and effective<=nowday-i)
 and not exists(select from entries where habit=hh.id and entries.day=nowday-i) group by i) g),
 'weekDays',(select jsonb_agg(to_jsonb(v) order by v.date) from (
 select d.dt as date,count(hh.id) as expected,count(e.habit) as filled from
 (select period_end(day,'week',day)-6+i dt from generate_series(0,6) i) d
 left join habits hh on hh.member=person.id and exists(select from rules rr where rr.habit=hh.id and rr.effective<=d.dt)
 left join entries e on e.habit=hh.id and e.day=d.dt group by d.dt) v),
 'reports',(select coalesce(jsonb_agg(ending order by ending desc),'[]') from deliveries where member=person.id and deliveries.period='month'),
 'members',case when me.admin then (select jsonb_agg(jsonb_build_object('id',id,'name',name,'email',email) order by id) from members) end);
 elsif op='group' then
 if period='week' then lastday:=period_end(day,'week',day); firstday:=lastday-6;
 elsif period='month' then firstday:=date_trunc('month',day)::date; lastday:=period_end(day,'month',day);
 else raise exception 'Periode tidak valid'; end if;
 if lastday>nowday or (period='month' and nowday<=lastday+7) then raise exception 'Periode belum diterbitkan'; end if;
 return (select jsonb_agg(jsonb_build_object('name',m.name,'items',summary(m.id,firstday,lastday)) order by m.id) from members m);
 elsif op='report' then
 select snapshot into strict result from deliveries where member=person.id and ending=day and deliveries.period='month'; return result;
 elsif op='profile' then
 if length(title) between 1 and 60 then update members set name=title where id=person.id; else raise exception 'Nama tidak valid'; end if;
 elsif op='invite' then
 if not me.admin or (p->>'email') !~ '^[^ @]+@[^ @]+\.[^ @]+$' or p->>'email' is null then raise exception 'Email tidak valid'; end if;
 update members set email=lower(trim(p->>'email')) where id=person.id;
 elsif op in ('entry','target','add') then
 -- Serialize rule edits and entry writes for this member.
 perform 1 from members where id=person.id for update;
 if op='add' then
 if title is null or length(title) not between 1 and 80 or coalesce(p->>'mode','') not in ('check','count') then raise exception 'Target tidak valid'; end if;
 insert into habits(member,kind,label,mode) values(person.id,'food',title,p->>'mode') returning * into h;
 else select * into strict h from habits where id=(p->>'habit')::bigint and member=person.id; end if;
 if op='entry' then
 if day>nowday or day<person.joined or (not me.admin and day<nowday-7) or not exists(select from rules where habit=h.id and effective<=day) then raise exception 'Tanggal di luar masa pengisian'; end if;
 n:=(p->>'amount')::int;
 if n is null or n<0 or (h.mode in ('check','outreach') and n>1) or (h.mode='minutes' and n>1440) or (h.mode='clock' and n>=1440) or length(coalesce(p->>'note',''))>500 then raise exception 'Isian tidak valid'; end if;
 insert into entries values(h.id,day,n,coalesce((p->>'shared')::boolean,false),coalesce(p->>'note',''))
 on conflict on constraint entries_pkey do update set amount=excluded.amount,shared=excluded.shared,note=excluded.note;
 else
 select * into r from rules where habit=h.id and effective<=nowday order by effective desc limit 1;
 n:=(p->>'cap')::int; f:=(p->>'friday')::int; w:=(p->>'weekend')::int;
 if period is null or period not in ('day','week','fortnight','month') or n is null or n<0 or
 (h.mode in ('clock','minutes','check') and period<>'day') or (h.mode='clock' and n>1439) or
 (h.mode='minutes' and greatest(n,f,w)>1440) or (h.mode='check' and n<>1) then raise exception 'Aturan tidak valid'; end if;
 startday:=coalesce(period_end(nowday,r.span,r.effective)+1,nowday+1);
 if period in ('week','fortnight') then startday:=startday+mod(8-extract(isodow from startday)::int,7);
 elsif period='month' and extract(day from startday)<>1 then startday:=(date_trunc('month',startday)+interval '1 month')::date; end if;
 delete from rules where habit=h.id and effective>nowday;
 insert into rules values(h.id,startday,period,n,f,w);
 end if;
 else raise exception 'Operasi tidak dikenal'; end if;
 return jsonb_build_object('saved',true,'effective',startday);
end $$;
create function prepare_reports() returns void language plpgsql set search_path=bhap,pg_catalog as $$
declare t date:=today(); finish date; firstday date; p text;
begin
 foreach p in array array['week','month'] loop
 if p='week' then finish:=t-mod(extract(isodow from t)::int,7); firstday:=finish-6;
 else finish:=(date_trunc('month',t-7)-interval '1 day')::date; firstday:=date_trunc('month',finish)::date; end if;
 insert into deliveries(member,period,ending,snapshot)
 select id,p,finish,jsonb_build_object('name',name,'start',firstday,'end',finish,'items',summary(id,firstday,finish),
 'weeks',case when p='month' then (select coalesce(jsonb_agg(jsonb_build_object('end',w.dt,'items',
  (select coalesce(jsonb_agg(item),'[]') from jsonb_array_elements(summary(m.id,w.dt-6,w.dt)) item
   where exists(select from rules rr where rr.habit=(item->>'id')::bigint and rr.span='week'
   and rr.effective=(select max(effective) from rules where habit=rr.habit and effective<=w.dt)))) order by w.dt),'[]')
  from (select firstday+i dt from generate_series(0,finish-firstday) i where extract(isodow from firstday+i)=7) w) end)
 from members m where email is not null and joined<=finish and not exists(select from deliveries d where d.member=m.id and d.period=p and d.ending=finish) on conflict do nothing;
 end loop;
end $$;
commit;
