begin;
create schema bhap;
revoke all on schema bhap from public;
set local search_path = bhap, pg_catalog;
create function today() returns date language sql stable as $$
 select (now() at time zone 'Asia/Jakarta')::date
$$;
create table members (
 id int primary key check(id between 1 and 7), name text not null, email text unique,
 admin boolean not null default false, joined date not null default bhap.today(),
 check(email is null or email=lower(trim(email)))
);
create unique index one_admin on members(admin) where admin;
create table habits (
 id bigint generated always as identity primary key, member int not null references members,
 kind text not null check(kind in ('social','quiet','sleep','food','attach')),
 label text not null, mode text not null check(mode in ('minutes','clock','check','count','outreach'))
);
create unique index fixed_trackers on habits(member,kind) where kind<>'food';
create table rules (
 habit bigint references habits, effective date not null, span text not null check(span in ('day','week','fortnight','month')),
 cap int check(cap>=0), friday int check(friday>=0), weekend int check(weekend>=0), primary key(habit,effective)
);
create table entries (
 habit bigint references habits, day date not null, amount int not null check(amount>=0),
 shared boolean not null default false, note text not null default '', primary key(habit,day)
);
create table deliveries (
 member int references members, period text not null, ending date not null,
 snapshot jsonb not null, sent boolean not null default false, primary key(member,period,ending)
);
insert into members(id,name) values (1,'Velysa'),(2,'Keisha'),(3,'Reviona'),(4,'Darren'),(5,'Jeremy'),(6,'Reynaldy'),(7,'Kelvin');
insert into habits(member,kind,label,mode)
select id,k,l,m from members cross join (values ('social','Sosmed','minutes'),('quiet','Saat Teduh','minutes'),('sleep','Jam Tidur','clock'),('attach','Attach','outreach')) x(k,l,m);
insert into habits(member,kind,label,mode) values
(1,'food','Makan pertama · 11.00–13.00','check'),(1,'food','Makan kedua · 17.00–19.00','check'),
(2,'food','Makanan manis','count'),(3,'food','Makan pertama · sekitar 12.00','check'),
(3,'food','Makan kedua · 18.00–20.00','check'),(3,'food','Sambal','count'),
(4,'food','Kopi','count'),(5,'food','Tanpa gula tambahan','check');
insert into rules
select id, bhap.today(), case when kind='attach' or label='Sambal' then 'week' when label='Makanan manis' then 'fortnight' else 'day' end,
case kind when 'quiet' then 60 when 'attach' then 1 when 'social' then (array[180,240,90,60,60])[member]
 when 'sleep' then (array[0,1380,0,0,1380])[member] else case when label='Sambal' then 3 else 1 end end,
 case when kind='social' then (array[180,360,360,60,60])[member] end,
 case when kind='social' then (array[300,300,180,60,60])[member] end from habits;
-- A partial first weekly or fortnightly quota starts on the next Monday.
update rules set effective=effective+(8-extract(isodow from effective)::int)
where span in ('week','fortnight') and extract(isodow from effective)<>1;
create function period_end(d date, span text, anchor date) returns date language sql immutable as $$
 select case span when 'day' then d when 'week' then d+7-extract(isodow from d)::int
 when 'fortnight' then d+13-mod(d-anchor,14)
 when 'month' then (date_trunc('month',d)+interval '1 month - 1 day')::date end
$$;
create function night(m int) returns int language sql immutable as $$ select case when m<1080 then m+1440 else m end $$;
-- One row per habit and expected day, grouped into its own rule period before scoring.
create function summary(who int, a date, b date) returns jsonb language sql stable set search_path=bhap,pg_catalog as $$
 with daily as (
 select h.id,h.kind,h.label,h.mode,d.day,r.span,r.effective,
 case when h.kind='social' then coalesce(case extract(isodow from d.day) when 5 then r.friday when 6 then r.weekend when 7 then r.weekend end,r.cap) else r.cap end cap,
 period_end(d.day,r.span,r.effective) ending,e.amount,e.shared
 from habits h join members m on m.id=h.member
 cross join lateral (select a-31+i as day from generate_series(0,b-a+31) i) d
 join lateral (select * from rules where habit=h.id and effective<=d.day order by effective desc limit 1) r on true
 left join entries e on e.habit=h.id and e.day=d.day where h.member=who and d.day>=m.joined
 ), buckets as (
 select id,kind,label,ending,cap, count(*) expected,count(amount) filled,
 case when cap is null then null
 when mode='outreach' then count(*) filter(where amount=1 and shared)>=cap
 when mode='count' then case when sum(amount)>cap then false when count(amount)=count(*) then true end
 when count(amount)=0 then null when mode='check' then max(amount)=1
 when mode='clock' then night(max(amount))<=night(cap)
 when kind='quiet' then max(amount)>=cap else max(amount)<=cap end met
 from daily where ending between a and b group by id,kind,label,ending,cap,mode
 ), totals as (
 select h.id,h.kind,h.label,(select count(*) from daily d where d.id=h.id and day between a and b) expected,
 (select count(amount) from daily d where d.id=h.id and day between a and b) filled,
 count(*) filter(where met) met,count(*) filter(where met=false and (k.kind<>'attach' or filled=expected)) missed,
 count(*) filter(where k.id is not null and (met is null or (k.kind='attach' and met=false and filled<expected))) pending
 from habits h left join buckets k on k.id=h.id where h.member=who group by h.id
 ) select coalesce(jsonb_agg(to_jsonb(t) order by id),'[]') from totals t
$$;
commit;
