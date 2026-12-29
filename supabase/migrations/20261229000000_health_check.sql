-- What /api/health asks the database. It runs a real query, so it only answers
-- while the database does, and it reads no tables, so there is nothing to see.
--
-- Only signed-out requests may call it: that is how the website asks.

create function public.health_check() returns boolean
language sql
stable
set search_path = ''
as $$
  select true;
$$;

revoke execute on function public.health_check() from public, anon, authenticated, service_role;
grant execute on function public.health_check() to anon;
