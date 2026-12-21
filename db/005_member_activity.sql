begin;
set local search_path=bhap,pg_catalog;

-- Keep the event key after dismissal so refreshing cannot recreate a deleted log.
create table notifications (
 id bigint generated always as identity primary key,
 member int not null references members,
 kind text not null check(kind in ('reminder','week','month')),
 day date not null,
 detail text not null,
 seen boolean not null default false,
 dismissed boolean not null default false,
 unique(member,kind,day)
);

alter function action(text,jsonb) rename to tracker_action;
create function action(identity_email text,p jsonb) returns jsonb
language plpgsql set search_path=bhap,pg_catalog as $$
declare
 who int;
 result jsonb;
 op text:=p->>'op';
 start_day date:=period_end(today(),'week',today())-6;
begin
 select id into strict who from members where email=lower(identity_email);
 if op in ('readNotice','deleteNotice') then
   update notifications set seen=true, dismissed=(op='deleteNotice')
   where member=who and id=(p->>'id')::bigint and not dismissed;
   if not found then raise exception 'Notifikasi tidak tersedia'; end if;
   return jsonb_build_object('saved',true);
 elsif op='groupLive' then
   return (select jsonb_agg(jsonb_build_object('id',m.id,'name',m.name,
     'items',summary(m.id,start_day,today()),'reflections',(
       select coalesce(jsonb_agg(jsonb_build_object('day',r.day,'kind',r.kind,'body',r.body)
         order by r.day desc,r.kind),'[]') from reflections r
       where r.member=m.id and r.day between start_day and today())) order by m.id)
     from members m);
 end if;

 result:=tracker_action(identity_email,p);
 if op<>'state' then return result; end if;

 insert into notifications(member,kind,day,detail)
 select who,'reminder',d.day,string_agg(h.label || case when e.habit is null
   then ' · hasil belum diisi' else ' · refleksi belum diisi' end,E'\n' order by h.id)
 from habits h join members m on m.id=h.member
 cross join (select today()-i as day from generate_series(0,7) i) d
 left join entries e on e.habit=h.id and e.day=d.day
 left join reflections r on r.member=h.member and r.kind=h.kind and r.day=d.day
 where h.member=who and d.day>=m.joined
 and exists(select from rules where habit=h.id and effective<=d.day)
 and (e.habit is null or (nullif(trim(e.note),'') is null and r.body is null))
 group by d.day on conflict(member,kind,day) do nothing;

 insert into notifications(member,kind,day,detail)
 select who,period,ending,coalesce((select string_agg(
   (x->>'label') || ' · ' || (x->>'filled') || '/' || (x->>'expected') || ' catatan lengkap',E'\n')
   from jsonb_array_elements(snapshot->'items') x),'Rekap tersedia.')
 from deliveries where member=who on conflict(member,kind,day) do nothing;

 return result || jsonb_build_object('clockHistory',(
   select coalesce(jsonb_agg(jsonb_build_object('kind',h.kind,'day',d.day,'amount',e.amount,'cap',r.cap)
     order by d.day desc,h.kind),'[]') from habits h
   join members m on m.id=h.member
   cross join (select (result->>'day')::date-i as day from generate_series(0,6) i) d
   join lateral (select cap from rules where habit=h.id and effective<=d.day order by effective desc limit 1) r on true
   left join entries e on e.habit=h.id and e.day=d.day
   where h.member=coalesce((p->>'member')::int,who) and h.mode='clock' and d.day between m.joined and today()),
 'notifications',(select coalesce(jsonb_agg(
   jsonb_build_object('id',id,'kind',kind,'day',day,'detail',detail,'seen',seen)
   order by day desc,id desc),'[]') from notifications where member=who and not dismissed));
end $$;
commit;
