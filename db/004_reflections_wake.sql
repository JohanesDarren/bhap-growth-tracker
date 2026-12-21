begin;
set local search_path=bhap,pg_catalog;
alter table habits drop constraint habits_kind_check;
alter table habits add check(kind in ('social','quiet','sleep','wake','food','attach'));
insert into habits(member,kind,label,mode) select id,'wake','Jam Bangun','clock' from members;
insert into rules(habit,effective,span,cap) select id,bhap.today(),'day',null from habits where kind='wake';
create table reflections (
 member int references members, kind text not null, day date not null, body text not null check(length(body) between 1 and 500),
 primary key(member,kind,day)
);
create or replace function summary(who int, a date, b date) returns jsonb language sql stable set search_path=bhap,pg_catalog as $$
 with daily as (
 select h.id,h.kind,h.label,h.mode,d.day,r.span,r.effective,
 case when h.kind='social' then coalesce(case extract(isodow from d.day) when 5 then r.friday when 6 then r.weekend when 7 then r.weekend end,r.cap) else r.cap end cap,
 period_end(d.day,r.span,r.effective) ending,e.amount,e.shared, (e.amount is not null and (nullif(btrim(e.note),'') is not null or ref.body is not null)) complete
 from habits h join members m on m.id=h.member
 cross join lateral (select a-31+i as day from generate_series(0,b-a+31) i) d
 join lateral (select * from rules where habit=h.id and effective<=d.day order by effective desc limit 1) r on true
 left join entries e on e.habit=h.id and e.day=d.day left join reflections ref on ref.member=h.member and ref.kind=h.kind and ref.day=d.day where h.member=who and d.day>=m.joined
 ), buckets as (
 select id,kind,label,ending,cap, count(*) expected,count(amount) filled,
 case when cap is null then null
 when mode='outreach' then count(*) filter(where amount=1 and shared)>=cap
 when mode='count' then case when sum(amount)>cap then false when count(amount)=count(*) then true end
 when count(amount)=0 then null when mode='check' then max(amount)=1
 when kind='wake' then max(amount)<=cap
 when mode='clock' then night(max(amount))<=night(cap)
 when kind='quiet' then max(amount)>=cap else max(amount)<=cap end met
 from daily where ending between a and b group by id,kind,label,ending,cap,mode
 ), totals as (
 select h.id,h.kind,h.label,(select count(*) from daily d where d.id=h.id and day between a and b) expected,
 (select count(*) from daily d where d.id=h.id and day between a and b and complete) filled,
 (select array_agg(day order by day) from daily d where d.id=h.id and day between a and b and not complete) incomplete_days,
 count(*) filter(where met) met,count(*) filter(where met=false and (k.kind<>'attach' or filled=expected)) missed,
 count(*) filter(where k.id is not null and (met is null or (k.kind='attach' and met=false and filled<expected))) pending
 from habits h left join buckets k on k.id=h.id where h.member=who group by h.id
 ) select coalesce(jsonb_agg(to_jsonb(t) order by id),'[]') from totals t
$$;
create or replace function action(identity_email text, p jsonb) returns jsonb language plpgsql set search_path=bhap,pg_catalog as $$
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
 'reflection',(select body from reflections where member=person.id and kind=hh.kind and reflections.day=action.day),
 'rule',(select to_jsonb(rr) from rules rr where habit=hh.id and effective<=day order by effective desc limit 1),
 'next',(select to_jsonb(rr) from rules rr where habit=hh.id and effective>day order by effective limit 1),
 'entry',(select to_jsonb(e) from entries e where habit=hh.id and e.day=action.day)) order by hh.id),'[]')
 from habits hh where hh.member=person.id),
 'gaps',(select coalesce(jsonb_agg(g order by g.day),'[]') from (
 select nowday-i as day,count(*) missing from generate_series(0,7) i cross join habits hh
 where hh.member=person.id and exists(select from rules where habit=hh.id and effective<=nowday-i)
 and not exists(select from entries where habit=hh.id and entries.day=nowday-i and (nullif(btrim(note),'') is not null or exists(select from reflections ref where ref.member=person.id and ref.kind=hh.kind and ref.day=nowday-i))) group by i) g),
 'weekDays',(select jsonb_agg(to_jsonb(v) order by v.date) from (
 select d.dt as date,count(hh.id) as expected,count(e.habit) filter(where nullif(btrim(e.note),'') is not null or exists(select from reflections ref where ref.member=person.id and ref.kind=hh.kind and ref.day=d.dt)) as filled from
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
 return (select jsonb_agg(jsonb_build_object('name',m.name,'items',summary(m.id,firstday,lastday),'id',m.id,'reflections',(select coalesce(jsonb_agg(jsonb_build_object('day',ref.day,'kind',ref.kind,'body',ref.body) order by ref.day desc,ref.kind),'[]') from reflections ref where ref.member=m.id and ref.day between firstday and lastday)) order by m.id) from members m);
 elsif op='weeklyReflection' then
 if person.id<>me.id or day<>period_end(day,'week',day) or day>nowday or nowday-day>7 then raise exception 'Tanggal di luar masa pengisian'; end if;
 if length(trim(p->>'note')) not between 1 and 500 or p->>'note' is null then raise exception 'Refleksi tidak valid'; end if;
 insert into reflections values(me.id,'weekly',day,trim(p->>'note')) on conflict on constraint reflections_pkey do update set body=excluded.body;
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
 insert into entries values(h.id,day,n,coalesce((p->>'shared')::boolean,false),case when h.kind='food' then '' else coalesce(p->>'note','') end)
 on conflict on constraint entries_pkey do update set amount=excluded.amount,shared=excluded.shared,note=excluded.note;
 if nullif(trim(p->>'note'),'') is null then
 delete from reflections ref where ref.member=person.id and ref.kind=h.kind and ref.day=action.day;
 else
 insert into reflections values(person.id,h.kind,day,trim(p->>'note')) on conflict on constraint reflections_pkey do update set body=excluded.body;
 end if;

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
commit;
