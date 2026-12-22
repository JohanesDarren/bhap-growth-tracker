begin;
set local search_path = bhap, pg_catalog;

-- Member sign-ins have no administrative privileges.
update members set admin=false where admin;

create table admin_sessions (
 token_hash bytea primary key,
 credential_tag bytea not null,
 expires_at timestamptz not null
);

create table admin_login_limit (
 id boolean primary key default true check (id),
 attempts integer not null check (attempts >= 0),
 starts_at timestamptz not null
);
insert into admin_login_limit values (true, 0, now());

commit;
