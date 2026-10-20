import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

// Only the disposable local stack is supported. Run before the retirement migration.
const migration = await readFile(new URL('../supabase/migrations/20260914205908_retire_legacy_access_paths.sql', import.meta.url), 'utf8');
const sql = `
begin;
create temporary table retirement_before as
select 'policy:' || tablename || ':' || policyname as key, row_to_json(p)::text as definition
from pg_policies p where schemaname = 'public'
union all
select 'function:' || p.oid::regprocedure::text, pg_get_functiondef(p.oid)
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in
('mac_can_use_legacy_admin_access','mac_can_use_legacy_family_link','mac_can_manage_tutor_profile');
do $test$
begin
  if to_regprocedure('public.mac_can_use_legacy_admin_access()') is null
     or to_regprocedure('public.mac_can_use_legacy_family_link(uuid)') is null then
    raise exception 'Refusal test requires the pre-retirement schema';
  end if;
end;
$test$;
insert into auth.users(id,email) values ('f9000000-0000-4000-8000-000000000059','retirement-refusal@example.test');
insert into public.profiles(user_id,full_name,email)
values ('f9000000-0000-4000-8000-000000000059','Refusal Fixture','retirement-refusal@example.test');
do $test$
declare refused boolean := false;
begin
  begin
    execute $migration$${migration}$migration$;
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'Legacy retirement blocked: profiles without enterprise identity remain' then
      raise;
    end if;
    refused := true;
  end;
  if not refused then raise exception 'Retirement unexpectedly accepted an unmatched profile'; end if;
end;
$test$;
create temporary table retirement_after as
select 'policy:' || tablename || ':' || policyname as key, row_to_json(p)::text as definition
from pg_policies p where schemaname = 'public'
union all
select 'function:' || p.oid::regprocedure::text, pg_get_functiondef(p.oid)
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in
('mac_can_use_legacy_admin_access','mac_can_use_legacy_family_link','mac_can_manage_tutor_profile');
do $test$
begin
  if exists ((table retirement_before except table retirement_after)
             union all (table retirement_after except table retirement_before)) then
    raise exception 'Refused retirement changed policies or helper definitions';
  end if;
end;
$test$;
rollback;
`;
const result = spawnSync('psql', ['--no-psqlrc', '--dbname=postgresql://postgres:postgres@127.0.0.1:54322/postgres', '--set=ON_ERROR_STOP=1'], { input: sql, encoding: 'utf8' });
if (result.error) throw result.error;
process.stdout.write(result.stdout);
process.stderr.write(result.stderr);
if (result.status !== 0) process.exit(result.status ?? 1);
console.log('PASS: actual retirement SQL refuses unmatched profile; policies/helpers unchanged; fixture rolled back.');
