-- Correct the Before User Created hook payload key to Supabase's documented user_metadata field.
-- Keep the Auth hook callable only by Supabase Auth, not by Data API roles.
create or replace function public.raye2_before_user_created(event jsonb)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare
  v_token text := event->'user'->'user_metadata'->>'raye2_access_invite';
  v_email text := lower(btrim(coalesce(event->'user'->>'email','')));
  v_invite public.raye2_platform_invites%rowtype;
begin
  if v_token is null or v_token !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('error',jsonb_build_object('http_code',403,'message','A valid Raye2 invitation is required to create an account.'));
  end if;
  select * into v_invite from public.raye2_platform_invites
  where token_hash=encode(extensions.digest(v_token,'sha256'),'hex') for update;
  if not found or v_invite.revoked_at is not null or v_invite.expires_at <= now()
    or v_invite.uses >= v_invite.max_uses
    or (v_invite.email is not null and v_invite.email <> v_email) then
    return jsonb_build_object('error',jsonb_build_object('http_code',403,'message','This Raye2 invitation is invalid, expired, revoked, or already used.'));
  end if;
  update public.raye2_platform_invites set uses=uses+1 where id=v_invite.id;
  return '{}'::jsonb;
end;
$$;
revoke all on function public.raye2_before_user_created(jsonb) from public,anon,authenticated;
do 'begin
  if exists (select 1 from pg_roles where rolname = ''supabase_auth_admin'') then
    execute ''grant usage on schema public to supabase_auth_admin'';
    execute ''grant execute on function public.raye2_before_user_created(jsonb) to supabase_auth_admin'';
  end if;
end';
