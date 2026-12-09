-- Raye2 release fixes: publish chat notifications, notify invite creators,
-- and enable the voice features requested for the development Preview.

-- The chat client subscribes to this table; without publication membership,
-- the notification INSERTs created by the message trigger never reach clients.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'raye2_notifications'
  ) then
    execute 'alter publication supabase_realtime add table public.raye2_notifications';
  end if;
end
$$;

-- A group invite is a redeemable link rather than a user-addressed invitation.
-- Notify its creator once a previously non-member redeems it successfully.
alter table public.member_notifications
  drop constraint if exists member_notifications_notification_type_check;

alter table public.member_notifications
  add constraint member_notifications_notification_type_check
  check (notification_type in (
    'follow',
    'community_reaction',
    'community_comment',
    'video_reaction',
    'video_comment',
    'video_comment_reply',
    'video_comment_reaction',
    'community_short_comment_reply',
    'community_short_comment_reaction',
    'community_comment_reply',
    'community_comment_reaction',
    'community_poll_vote',
    'community_announcement',
    'event_reminder',
    'mention',
    'group_join_request',
    'group_join_decision',
    'group_invite_accepted',
    'live_start'
  ));

create or replace function public.raye2_join_group_invite(p_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_invite public.raye2_group_invites%rowtype;
  v_was_member boolean := false;
begin
  if auth.uid() is null then
    raise exception 'sign in required' using errcode = '42501';
  end if;

  select *
  into v_invite
  from public.raye2_group_invites
  where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
    and revoked_at is null
    and expires_at > now()
    and (max_uses is null or uses < max_uses)
  for update;

  if not found then
    raise exception 'invite is invalid, expired or exhausted' using errcode = '22023';
  end if;

  if exists (
    select 1
    from public.member_blocks b
    join public.raye2_groups g on g.id = v_invite.group_id
    where (b.blocker_id = auth.uid() and b.blocked_id = g.owner_id)
       or (b.blocker_id = g.owner_id and b.blocked_id = auth.uid())
  ) then
    raise exception 'group is unavailable' using errcode = '42501';
  end if;

  select exists (
    select 1
    from public.raye2_group_members m
    where m.group_id = v_invite.group_id
      and m.user_id = auth.uid()
      and m.status = 'active'
  ) into v_was_member;

  insert into public.raye2_group_members(group_id, user_id, role, status)
  values (v_invite.group_id, auth.uid(), 'member', 'active')
  on conflict (group_id, user_id) do update
    set status = 'active'
    where public.raye2_group_members.status <> 'banned';

  if not found then
    raise exception 'group membership is unavailable' using errcode = '42501';
  end if;

  update public.raye2_group_invites
  set uses = uses + 1
  where id = v_invite.id;

  if not v_was_member
     and v_invite.created_by <> auth.uid()
     and not exists (
       select 1
       from public.member_blocks b
       where (b.blocker_id = v_invite.created_by and b.blocked_id = auth.uid())
          or (b.blocker_id = auth.uid() and b.blocked_id = v_invite.created_by)
     ) then
    -- Notifications are best-effort: they must never undo a successful join.
    begin
      insert into public.member_notifications(
        recipient_id, actor_id, notification_type, target_type, target_id, message
      )
      values (
        v_invite.created_by,
        auth.uid(),
        'group_invite_accepted',
        'group',
        v_invite.group_id,
        'joined your group using your invite link'
      );
    exception when others then
      null;
    end;
  end if;

  return v_invite.group_id;
end;
$function$;

-- The server-side voice RPCs intentionally obey owner-controlled platform rules.
-- Turn on both launch voice modes in the development project; administrators can
-- still switch either feature off from the platform rules panel.
update public.raye2_platform_rules
set rule_value = 'true'::jsonb,
    status = 'active',
    description = case rule_key
      when 'voice.private_call.enabled' then 'One-to-one Raye2 voice calls are enabled for the development release.'
      else 'Raye2 group voice rooms are enabled for the development release.'
    end,
    updated_at = now()
where rule_key in ('voice.private_call.enabled', 'voice.group_room.enabled');

insert into public.raye2_admin_audit_log(
  actor_id, action, target_type, target_id, reason, details
)
values (
  null,
  'release_voice_features_enabled',
  'platform_rules',
  'voice.private_call.enabled,voice.group_room.enabled',
  'Enabled voice calling for the Raye2 development Preview at the project owner request.',
  jsonb_build_object(
    'environment', 'development',
    'rules', jsonb_build_object(
      'voice.private_call.enabled', true,
      'voice.group_room.enabled', true
    )
  )
);

-- The invite RPC is intentionally callable only by signed-in members.
revoke all on function public.raye2_join_group_invite(text) from public, anon;
grant execute on function public.raye2_join_group_invite(text) to authenticated;
