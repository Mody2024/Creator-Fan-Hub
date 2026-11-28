-- Serialize lazy public poll promotion so concurrent page requests cannot
-- open multiple scheduled polls and violate the single-open-poll invariant.
create or replace function public.raye2_open_due_polls()
returns integer
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_opened integer := 0;
begin
  -- Every caller takes the same transaction-scoped lock before checking state.
  perform pg_advisory_xact_lock(hashtextextended('raye2:public-poll-open', 0));

  if exists (select 1 from public.polls where status = 'open') then
    return 0;
  end if;

  with due as (
    update public.polls p
    set status = 'open'
    where p.id = (
      select p2.id from public.polls p2
      where p2.status = 'scheduled'
        and p2.starts_at is not null
        and p2.starts_at <= now()
        and (p2.ends_at is null or p2.ends_at > now())
        and (select count(*) from public.poll_options o where o.poll_id = p2.id) >= 2
      order by p2.starts_at asc
      limit 1
    )
    returning 1
  )
  select count(*) into v_opened from due;
  return v_opened;
end;
$fn$;

revoke all on function public.raye2_open_due_polls() from public;
grant execute on function public.raye2_open_due_polls() to anon, authenticated;
notify pgrst, 'reload schema';
