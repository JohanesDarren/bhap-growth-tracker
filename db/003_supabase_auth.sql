-- Run on the Supabase project, then enable this Before User Created hook in Auth.
begin;
create function bhap.before_user_created(event jsonb) returns jsonb
language plpgsql stable security definer set search_path=pg_catalog,bhap as $$
begin
 if exists(select from bhap.members where email=lower(event->'user'->>'email')) then
  return '{}'::jsonb;
 end if;
 return jsonb_build_object('error',jsonb_build_object('http_code',403,'message','Email belum terdaftar sebagai anggota BHAP.'));
end $$;
revoke all on function bhap.before_user_created(jsonb) from public;
grant usage on schema bhap to supabase_auth_admin;
grant execute on function bhap.before_user_created(jsonb) to supabase_auth_admin;
-- Restrict other function calls even for roles allowed to look up the hook.
revoke execute on all functions in schema bhap from public;
commit;
