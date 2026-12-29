-- Access test for public.health_check(). Checks who can call it, then undoes
-- everything by raising at the end.
--
--   supabase db query --linked -f supabase/tests/health_check.sql
--   psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -f supabase/tests/health_check.sql
--
-- Success ends with the error "HEALTH CHECK TEST PASSED". Any other error is a
-- failed check.

do $$
begin
  -- Signed out: this is how the website asks.
  set local role anon;
  assert public.health_check(), 'anon should get an answer';

  -- Nobody else needs it.
  set local role authenticated;
  begin
    perform public.health_check();
    raise exception 'authenticated must not be able to call health_check';
  exception when insufficient_privilege then null;
  end;

  set local role service_role;
  begin
    perform public.health_check();
    raise exception 'service_role must not be able to call health_check';
  exception when insufficient_privilege then null;
  end;

  reset role;
  raise exception 'HEALTH CHECK TEST PASSED';
end;
$$;
