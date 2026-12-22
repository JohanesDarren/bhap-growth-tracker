begin;
set local search_path=bhap,pg_catalog;

-- Sleep entries use the night label. Wake entries use the following calendar date.
create view sleep_nights as
select h.member,e.day,e.amount bedtime,w.amount waking,
 case when 1440+w.amount>=night(e.amount)
 then 1440+w.amount-night(e.amount) end minutes
from habits h join entries e on e.habit=h.id
join habits morning on morning.member=h.member and morning.kind='wake'
left join entries w on w.habit=morning.id and w.day=e.day+1
where h.kind='sleep';

alter function summary(int,date,date) rename to habit_summary;
create function summary(who int,a date,b date) returns jsonb language sql stable
set search_path=bhap,pg_catalog as $$
 select jsonb_agg(case when item->>'kind'='sleep' then item || (
   select jsonb_build_object('average_minutes',round(avg(minutes))::int,'nights',count(minutes))
   from sleep_nights where member=who and day between a and b
 ) else item end order by ord)
 from jsonb_array_elements(habit_summary(who,a,b)) with ordinality as t(item,ord)
$$;

alter function action(text,jsonb) rename to activity_action;
create function action(identity_email text,p jsonb) returns jsonb language plpgsql
set search_path=bhap,pg_catalog as $$
declare result jsonb; d date; who int; k text; habit_id bigint;
begin
 if p->>'op'='sleepSession' then
   select id into strict who from members where email=lower(identity_email);
   who:=coalesce((p->>'member')::int,who);
   d:=(p->>'day')::date;
   if d is null or not (p ? 'sleep' or p ? 'wake') then raise exception 'Isi jam terlebih dahulu'; end if;
   foreach k in array array['sleep','wake'] loop
     if p ? k then
       select id into strict habit_id from habits where member=who and kind=k;
       perform tracker_action(identity_email,jsonb_build_object('member',who,'op','entry',
         'habit',habit_id,'day',d+case when k='wake' then 1 else 0 end,
         'amount',p->k->'amount','note',p->k->>'note'));
     end if;
   end loop;
   if exists(select from sleep_nights where member=who and day=d and waking is not null and minutes is null)
   then raise exception 'Jam bangun mendahului jam tidur. Periksa tanggal malam dan kedua jam.'; end if;
   return jsonb_build_object('saved',true);
 end if;
 result:=activity_action(identity_email,p);
 if p->>'op'='state' then
   d:=(result->>'day')::date;
   who:=coalesce((p->>'member')::int,(result->'me'->>'id')::int);
   return result || jsonb_build_object('morning',(
     select h from jsonb_array_elements(tracker_action(identity_email,p||jsonb_build_object('day',d+1))->'habits') h
     where h->>'kind'='wake'
   ),'sleepHistory',(
     select coalesce(jsonb_agg(jsonb_build_object('day',d-i,'bedtime',n.bedtime,'waking',w.amount,'minutes',n.minutes)
        order by i),'[]')
     from generate_series(0,6) i join members m on m.id=who and d-i>=m.joined
     left join sleep_nights n on n.member=who and n.day=d-i
     left join habits morning on morning.member=who and morning.kind='wake'
     left join entries w on w.habit=morning.id and w.day=d-i+1
   ));
 end if;
 return result;
end $$;
commit;
