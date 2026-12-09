-- Preserve explicit authenticated-only access when replacing the group invite RPC.
revoke all on function public.raye2_join_group_invite(text) from public, anon;
grant execute on function public.raye2_join_group_invite(text) to authenticated;
