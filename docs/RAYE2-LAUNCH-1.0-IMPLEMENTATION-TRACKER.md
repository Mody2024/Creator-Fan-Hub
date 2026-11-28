# Raye2 Launch 1.0 implementation tracker

> **Latest release audit (2026-11-26):** [Raye2 Launch 1.0 audit, verified state and release blockers](RAYE2-LAUNCH-1.0-AUDIT-2026-11-26.md). Use that audit for the current implementation/verification baseline; the historical batch notes below are not a live progress percentage.

This tracker is scoped to the communication-first launch. It is separate from the legacy ten-wave full-platform estimate in `RAYE2-IMPLEMENTATION-PROGRESS.md`. A design reference, route, or schema alone does not count as a finished user-facing feature.

## Batch 1 — 2026-11-25: PWA foundation

- Added `public/manifest.webmanifest` with standalone install metadata, Raye2 theme colors, app icons, and Messages/Groups shortcuts.
- Added a bilingual offline fallback page.
- Added a production-only service-worker registration component.
- Added `public/sw.js`: it caches only immutable same-origin public assets. Navigations remain network-only; when offline they receive the generic offline page. API, auth, creator, Raye2, and group paths are excluded from caching to avoid storing private content on a shared device.
- Added automated source-contract coverage for manifest metadata, privacy-safe caching boundaries, and registration wiring.
- **Verification:** automated tests, TypeScript, lint, and Next.js production build passed on commit `942d569c22f4c95cb7f8fd38d72fddf93538bc8b`. Real-browser install prompt, update behavior, and offline behavior remain unverified.
- **Safety boundary:** no backend, database, auth, role, or production configuration was changed.

## Launch work remaining

| Area | Status | Required completion |
|---|---|---|
| Shared chalk shell and responsive navigation | Design reference exists | Integrate/verify the Launch 1.0 design without replacing the preserved full-platform branch |
| Chat and messaging | Existing functionality; design pass exists | Real-session visual QA; details/member panel, room list, threads, message actions, voice controls, polls |
| Groups and rooms | Existing foundations | Three-step creation, group identity, roles/permissions, rooms/categories, stage controls |
| Voice and screen sharing | Existing voice foundations | Stage UX, screen-share flow and browser fallback; consent and live-session acceptance |
| Polls | Basic implementation exists | Image choices, multi-select, deadlines, live results, creator/admin permission enforcement |
| Invitations | Redemption exists | Admin invitation dashboard and invite-only onboarding acceptance |
| Admin | Existing backend and partial UI | Complete admin navigation/content design, storage/limits/retention/cleanup controls, audit-safe workflows |
| Events and collaboration | Events route exists | Calendar/reminders, shared notes/resources, tasks and deadlines |
| Member identity | Existing profile foundations | Badges, achievements, translation/summaries if approved for launch |
| PWA | Foundation added in Batch 1 | CI, build, install prompt, update behavior, offline fallback, mobile/desktop QA |
| Accessibility and localization | Partial | EN/AR route audit, keyboard/focus, labels, contrast, reduced motion |
| Release readiness | Not complete | Preview env, real signed-in tests, security checks, owner acceptance; no production push without approval |



## Batch 2 — 2026-11-25: Group creation wizard

- Replaced the one-screen group creation modal with a three-step flow: group basics, public/private visibility, and a final review.
- Added bilingual English/Arabic copy, an accessible progress indicator, clear public/private explanations, and a mobile-friendly layout using the existing Raye2 palette.
- Kept the existing `raye2_create_group` RPC and its current fields unchanged. No database or authorization changes were made; advanced group identity, custom roles, and room creation remain separate implementation work.
- Added an automated source-contract test for the three-step flow and its existing RPC boundary.
- **Verification:** automated tests, type-check, lint, and build passed on commit `942d569c22f4c95cb7f8fd38d72fddf93538bc8b`. Real Supabase group creation and browser/device QA remain pending.



## Batch 3 — 2026-11-25: Launch design integration and access rules

- Imported the 119 changed files from Claude's `design/launch-1.0` PR into `development` while preserving the source design branch and full-platform design branch.
- Added the shared inline language control to the main shell, creator workspace chrome, and admin header; wired the editable language label through the public shell.
- Connected the launch media gate to a shared server-side platform-admin check. Active `owner` and `admin` accounts retain media access; ordinary members see the Launch 1.0 Coming Soon state. The check fails closed.
- Made the public home, Raye2 home, and search surfaces communication-first for members while retaining media discovery for platform admins.
- Removed the member-facing Videos/Mini's/Moments search filters during Launch 1.0; group and creator discovery remain available.
- Locked the live appearance to the single Raye2 dark palette, approved blue accents, and one logo preview theme. Deferred scheduled theme creation.
- Updated validation contracts to reflect the shared shell, admin-only media visibility, and the fixed brand theme.

## Verification status

- The media-worker container image built successfully in CI.
- Full CI passed on commit `942d569c22f4c95cb7f8fd38d72fddf93538bc8b`: static validation, automated tests, TypeScript, lint, Next.js production build, and media-worker image build.
- The one remaining legacy light-theme selector and the missing locale-cookie import found during verification were fixed before the passing run.
- Browser/device QA, authenticated admin/member checks against the live Supabase project, Arabic visual review, accessibility review, and final Vercel preview verification are still pending.
- Production branch and deployment remain untouched; all work is on `development`.


## Progress accounting

- **Overall full-platform implementation:** carry forward the last agreed **93%** baseline; do not reduce it because Launch 1.0 is being tracked as a separate release scope.
- **Launch 1.0 batches added:** PWA foundation, group-creation wizard, Claude Launch 1.0 shell integration, shared language controls, fixed-theme enforcement, communication-first home/search, and server-side admin media bypass are implemented and CI-verified.
- **Automated verification:** passed for the exact commit above.
- **Not yet browser/device tested:** installability/offline behavior, responsive page-by-page visual QA, authenticated member/admin access, real group creation, Arabic route review, accessibility, and Vercel preview.
- **Not yet implemented to launch acceptance:** advanced chat threads/member panels/message actions, room and role management, stage/screen-share UX, advanced polls, admin invite dashboard, full admin content/storage/retention UI, and collaboration modules.

## Batch 4 — 2026-11-26: Platform invite-only admission

- Added `raye2_platform_invites`, storing only SHA-256 token hashes; browser roles have no direct table access.
- Added owner-only create/revoke operations and admin-readable invitation metadata. Creation and revocation are written to the Raye2 audit log.
- Added a Supabase Auth Before User Created hook function that rejects missing, invalid, expired, revoked, exhausted, or email-mismatched invitation codes. It locks the invitation row and increments usage only for an accepted signup.
- Added an owner-facing Platform invitations panel with one-time link display, optional email restriction, expiry, use limits, refresh, and revocation.
- Signup now requires an invitation code and passes it through Auth user metadata. Existing group invitations remain a separate mechanism.
- Added source-contract tests for the migration, hook security boundary, signup metadata, and admin controls.
- **Not yet complete / not claimed as secure in production:** the migration has only been committed to `development`; it has not been applied to the live Supabase database. The Supabase Auth **Before User Created** hook must be configured to call `pg-functions://postgres/public/raye2_before_user_created`. Direct signup rejection, invite acceptance, expiry, revocation, and concurrent-use behavior still require live tests after that configuration.
- **CI correction:** the first migration check failed because its plain-PostgreSQL test instance does not define Supabase's managed `supabase_auth_admin` role. The migration now conditionally grants the Auth hook to that role when present. A second SQL quoting issue was corrected; the final invite-admission migration passed the full CI workflow on commit `a5bd7ac1ffb6efdd1f54470e8570006b1150724d` (static validation, automated tests, TypeScript, lint, Next.js production build, and media-worker image build).
- **Deployment:** Vercel has started a development preview for the correction. The earlier Vercel rate-limit failure was on a prior attempt. A Cloudflare integration also reports a failed check labelled `production`; no manual production deployment was initiated, and the branch-to-environment mapping needs owner review before release. No changes were made to `main` or the live Supabase database.


## Batch 5 — 2026-11-26: Voice safety and invitation admin usability

- Hardened group-room push-to-talk so pressing Space or holding the Talk control cannot reopen a microphone while the participant is muted. Unmuting while push-to-talk is enabled leaves the microphone closed until a deliberate transmit action.
- Added source-contract coverage for the mute / push-to-talk interaction.
- Platform invitation inventory now loads automatically when an owner opens the Invitations tab; manual refresh remains available. Added regression coverage for the initial load.
- **Verification:** the invite-admission migration itself passed the complete CI workflow on commit `a5bd7ac1ffb6efdd1f54470e8570006b1150724d`. The later voice and auto-load changes are committed to `development`; their latest workflow has not yet completed successfully, so they are implemented but not yet CI-verified. Vercel preview builds remain blocked by the account's build-rate limit.
- **Live acceptance still required:** Supabase migration and Auth hook configuration are not applied; invite-only admission must not be advertised as enforced until the hook is configured and tested. Voice behavior still needs two-account browser/device acceptance.

## Batch 6 — 2026-11-26: Private-call screen sharing

- Added a negotiated video transceiver to private WebRTC calls so a participant can begin sharing after the call connects without a second offer/answer renegotiation.
- Added explicit user-initiated display capture with video only; system/display audio is not captured.
- Added a remote screen stage, visible local sharing state, browser/device support feedback, and stop handling when the user ends capture from the browser's native sharing controls.
- Screen tracks are stopped and detached when sharing ends or the call is cleaned up. The screen stream is live-only and is not written to Raye2 storage.
- Group-room screen sharing was already present in the current source; this batch closes the corresponding private-call gap. The 2026-11-26 audit's blanket statement that screen sharing was absent is stale and described its earlier audited snapshot.
- Added source-contract regression coverage for private-call capture, sender lifecycle, cleanup, and the screen-share stage.
- Hardened remote track handling so the initially muted negotiated video transceiver stays hidden until frames arrive, and the stage hides again when the remote track mutes or ends.
- **Verification:** code and regression assertions are committed to development; full CI and browser/device acceptance have not yet passed for this batch. Test two real accounts on desktop browsers, verify remote video/audio together, user-stop behavior, permission denial, reconnect/end cleanup, and mobile fallback. Vercel's build-rate-limit check remains a separate deployment blocker.
- **Safety boundary:** no Supabase schema, Auth configuration, main branch, or production deployment was changed.

## Batch 7 — 2026-11-26: Conversation history pagination and verification repairs

- Added an explicit **Load earlier messages** control to direct and group conversations. It fetches the preceding 100 messages for the selected conversation, so the initial cross-conversation preview query's 600-row cap no longer permanently hides older messages in a busy account.
- Older pages merge without duplicates, preserve chronological order, load sender profiles and reaction state, and preserve the message-list scroll position while older content is prepended.
- Added request sequencing so a delayed history response from a conversation the user has already left cannot update the newly selected conversation's paging state.
- Added English and Arabic labels plus regression coverage for paging, the timestamp cursor, scroll preservation, and conversation-switch reset.
- Corrected the private-call screen-stage background to use the Raye2 theme surface token instead of an off-palette hard-coded hex value.
- Corrected the invitation inventory's automatic loader to use an async error-handled flow; this removed the implicit-`any` TypeScript error found by CI.
- **Verification:** GitHub Actions Free CI passed on code commit `2fee1596dfc91bfd6e551194119a66f1b33295cc` (1,087 automated tests; static repository/migration validation; TypeScript; lint; Next.js production build; media-worker image build). Run: https://github.com/Mody2024/Creator-Fan-Hub/actions/runs/45723448556
- **Still requires live acceptance:** test paging with two accounts and long conversations, confirm older reply roots load, verify the scroll position on desktop and mobile, and check realtime updates while loading history. This is automated CI verification, not a substitute for real-device testing.
- Vercel preview remains blocked by the account's build-rate limit. No live Supabase migration/Auth hook, `main` branch, or production deployment was changed.


## Batch 8 — 2026-11-26: Incremental realtime messaging

- Replaced the raye2_messages realtime handler's full loadData(userId) reload with row-scoped, RLS-respecting fetches and incremental local updates.
- Inserts and edits merge by message ID without discarding previously paginated history; sender profile details are refreshed when needed.
- Deletes remove the message and pinned-message entry, then refresh the affected conversation's latest-message preview.
- Conversation previews and unread counts are updated from incoming message events; older events do not overwrite a newer preview.
- Added dedicated realtime synchronization for message reaction counts / the current user's reactions and for the signed-in user's notification inbox. These changes no longer depend on a full platform reload.
- Added regression tests for incremental message handling, deletion, sender identity, unread state, reactions, and notifications.
- **Verification:** full GitHub Actions CI passed on commit 078a03483d26423b9118d06c46676851ea633285, including the automated repository checks and test suite (1,089 tests), TypeScript, lint, Next.js production build, and media-worker image build. The run also includes the explicit TypeScript annotation fix committed as 9043192e33da54be15812c81a9676edfa54f1cb1. Run: https://github.com/Mody2024/Creator-Fan-Hub/actions/runs/45724801330
- **Live acceptance still required:** use two or more accounts to verify inserts, edits, deletes, reactions, notifications, unread/read behavior, thread replies, pinned messages, and paging while realtime events arrive. Confirm no duplicate notifications or stale previews, and test reconnect/reload behavior.
- No Supabase migration, Auth configuration, main branch, or production deployment was changed.


## Batch 9 — 2026-11-26: Voice-room disconnect recovery

- Unexpected LiveKit room disconnects now clear stale participant, speaker, host, moderation, mute, screen-share, and recording UI state; the disconnected user is informed that they can rejoin.
- The disconnect handler releases the associated server-side voice session through `raye2_leave_voice_session`, guarded so a manual leave does not issue the cleanup RPC twice.
- Manual leave now attempts server-side session cleanup even if the local LiveKit transport disconnect throws.
- Added regression coverage for unexpected disconnect cleanup and manual leave resilience.
- **Verification:** full GitHub Actions CI passed on commit `e6a155d0a59491dc4c09d40c36fbcfbacac724ae`: automated tests, static repository/migration validation, TypeScript, lint, Next.js production build, and media-worker image build. Run: https://github.com/Mody2024/Creator-Fan-Hub/actions/runs/45725122437
- **Live acceptance still required:** disconnect/reconnect real participants, confirm server sessions are released, and verify host handoff, moderation, screen sharing and recording state on desktop/mobile browsers.
- No Supabase migration, Auth configuration, main branch, or production deployment was changed.


## Batch 10 — 2026-11-26: Independent, paginated message threads

- Thread replies are now fetched directly from `raye2_messages` for the selected conversation and parent message instead of being derived only from the main chat's currently loaded message window.
- The thread opens with the latest 100 replies, ordered chronologically in the UI; older replies can be loaded in additional 100-message pages.
- Added loading, empty, and older-replies states in English and Arabic. Sender profiles for fetched replies are loaded through the current user's Supabase session and RLS.
- Added request sequencing and cancellation guards so a late response from a closed/switched thread cannot overwrite the current thread.
- Added source-contract regression tests for independent loading, page size/cursor, locale labels, and thread states.
- **Verification:** full GitHub Actions CI passed on code commit `72f82ffe08299999e3b9d0047cd6198015bebe8e`: 1,093 automated tests passed; static repository/migration validation, TypeScript, lint, Next.js production build, and media-worker image build passed. Run: https://github.com/Mody2024/Creator-Fan-Hub/actions/runs/45726528780
- **Live acceptance still required:** open threads whose replies are older than the main history page, paginate several pages, switch conversations while a request is in flight, and verify new replies appear correctly with two accounts on desktop/mobile.
- No Supabase migration, Auth configuration, main branch, or production deployment was changed.


## Batch 11 — 2026-11-26: Shared group-voice speaker queue

- Added a shared, ordered hand-raise queue backed by the voice participant roster, synchronized on join and participant updates.
- The queue displays participant names and positions in the room UI in English and Arabic.
- Added source-contract regression coverage for queue loading, ordering and display.
- **Verification status:** the two associated GitHub Actions runs were superseded/cancelled by later commits before a completed CI result was available. Treat this batch as implemented but not CI-verified yet.
- No live database, main branch or production changes.

## Batch 12 — 2026-11-26: Private chat attachments

- Added a private raye2-chat-attachments bucket and conversation-scoped Storage RLS: only conversation members can read; uploads are restricted to the authenticated sender's own folder; deletion is restricted to the owner.
- Chat uploads use the existing storage reservation RPC and a 50 MiB file cap. Downloads use short-lived signed URLs, not public links.
- Added composer file selection, attachment removal, message metadata and inline attachment links. Failed message insertion attempts to remove the uploaded object.
- Added regression tests for the private bucket, membership policies, reservation, upload, signed URLs and composer handling.
- **Verification status:** earlier CI attempts were cancelled as newer commits arrived. The latest combined CI run will determine verification.
- Migration is not applied to live Supabase. Two-account access tests remain outstanding.

## Batch 13 — 2026-11-26: Voice-message recording and playback

- Added user-initiated microphone recording through MediaRecorder, with explicit start/stop controls and microphone-track cleanup.
- Voice notes are capped at 10 MiB, saved as private voice_note attachments, and played with an inline audio player from a signed URL.
- Supports browser-reported WebM, OGG and MP4 recording formats. The private bucket MIME allow-list includes MP4 and generic binary fallback for supported browser/file handling.
- Sending is disabled while recording is active; voice notes must be stopped and attached before sending.
- Added regression coverage for recording, size limits, private signed playback and accepted MIME types.
- **Verification status:** awaiting the combined development-branch CI run. Browser microphone permissions, Safari/Chrome playback and two-account delivery still require live acceptance.
- No Supabase migration has been applied, and no main or production changes were made.


## Batch 14 — 2026-11-26: Live conversation poll results

- Poll cards now subscribe to the poll's vote and poll-state rows through Supabase Realtime.
- A member's vote refreshes the live totals for other members; closing a poll refreshes its closed state without requiring a manual reload.
- Realtime subscriptions are removed when the poll card unmounts or the message changes.
- Added source-contract regression coverage for both subscriptions and cleanup.
- **Verification:** full GitHub Actions CI passed on commit 0d47b6a359ebcb93c2f7b245b8d2c5608bb7a9b8 (1,097 automated tests; repository/migration validation; TypeScript; lint; Next.js production build; media-worker image build). Run: https://github.com/Mody2024/Creator-Fan-Hub/actions/runs/45728800465
- Existing poll permissions remain server-enforced: only conversation members may read/vote, and only the poll author or group manager may close.
- Realtime migration is not applied to live Supabase. Two-account acceptance remains outstanding.
- No live migration, main branch or production deployment changed.


## Batch 15 — 2026-11-26: Notification helper search-path hardening

- Added an additive migration that pins the search path to the empty path for the two live notification helper functions flagged by Supabase Security Advisor: raye2_in_quiet_hours and raye2_notification_category.
- Both functions are invoker functions and use built-in operations only; the change removes mutable role search-path resolution without changing their return behavior or access grants.
- Added a migration-contract regression test.
- **Verification:** full GitHub Actions CI passed on commit 1e26ba47810fdfaa3d5f19a61e8aefc12e201bc5 (1,098 automated tests; repository/migration validation; TypeScript; lint; Next.js production build; media-worker image build). Run: https://github.com/Mody2024/Creator-Fan-Hub/actions/runs/45729132249
- The migration has not been applied to live Supabase, so the live advisor will continue to report the two existing mutable search paths until the migration is separately authorized and applied.
- No production database, main branch or deployment changed.


## Security review follow-up — live read-only snapshot (2026-11-26)

- Supabase project was healthy during the read-only inspection.
- Security Advisor reported: 44 RLS-enabled tables without policies (many appear intended for service-role/RPC-only access and need grant-level verification); 2 mutable search paths (addressed in Batch 15 code, not yet live-applied); 70 anon-callable SECURITY DEFINER functions; 416 authenticated-callable SECURITY DEFINER functions; and leaked-password protection disabled.
- The function warnings are not proof that every endpoint is exploitable: many public read RPCs and authenticated user RPCs are intentionally exposed and have authorization checks. They require a per-function review rather than blanket revocation.
- Read-only inspection specifically confirmed that the live raye2_run_maintenance() SECURITY DEFINER function is callable by anon and authenticated and invokes expiry plus message-retention sweeps. The live raye2_sweep_message_retention(text) function is callable by authenticated. Several due-publish/expiry helpers are also publicly callable. Their intended callers and scheduling must be traced before changing grants, to avoid silently breaking retention or scheduled publishing.
- The live database did not have pg_cron or pg_net installed at inspection time. Do not assume database-native scheduling exists.
- No live data/schema/Auth settings were changed. The next security batch should trace all maintenance RPC callers and replace public trigger paths with a guarded admin/service-role or externally scheduled path before revoking access.


## Batch 16 — 2026-11-26: Guard maintenance and retention RPCs

- Live read-only inspection confirmed that anonymous visitors could directly invoke the SECURITY DEFINER maintenance runner, and any authenticated member could directly invoke message-retention and disappearing-message sweeps.
- Added an additive migration that restricts the maintenance runner and due community-post publishing to a platform owner/admin or service role. Direct execution of internal expiry and message-deletion worker RPCs is revoked from anon/authenticated and retained for service_role; the SECURITY DEFINER runner invokes them internally.
- Updated the community page and Raye2 client so global maintenance and scheduled community publishing only run after the signed-in account is confirmed as a platform owner/admin. Mini's, Clips and Moments read pages no longer trigger global cleanup for every visitor; expired entries are filtered by expiry timestamps.
- Added regression coverage for role checks, function grants and gated page/client call paths.
- **Verification:** full GitHub Actions CI passed on commit `45c99f61b5d68d67ff4c56095faa5a646b26d611`: automated tests, static repository/migration validation, TypeScript, lint, Next.js production build, and media-worker image build. Run: https://github.com/Mody2024/Creator-Fan-Hub/actions/runs/45730164589
- The migration is not applied to live Supabase; the live project remains exposed until the migration is separately authorized and applied.
- No service-role secret was added to Vercel or Git. No live database, main branch or production deployment changed.

## Batch 17 — 2026-11-28: Consolidate remaining lifecycle workers behind guarded maintenance

- Extended the guarded maintenance runner to execute idle voice-room expiry, long-video expiry, watch-session expiry, and scheduled video publishing.
- Revoked direct execution of those four global lifecycle workers from `public`, `anon`, and `authenticated`; retained service-role execution and the runner's owner-context internal calls.
- Preserved the scheduled public-poll opener as a separate bounded operation: it only opens a due scheduled poll when no poll is already open. Added a regression assertion to document that intentional public entry point.
- Expanded regression coverage for all four worker grants and runner call paths.
- **Verification:** full GitHub Actions CI passed on commit `e41b52b5f59f6cde4f867d104359eb8b7c9c3422`: repository integration validation and automated tests, TypeScript, lint, Next.js production build, and media-worker image build. Run: https://github.com/Mody2024/Creator-Fan-Hub/actions/runs/46173115628
- **Live acceptance/security state:** neither the Batch 16 nor Batch 17 migration has been applied to live Supabase. Existing live grants remain until separately approved and applied. No live database, Auth configuration, main branch, or production deployment was changed.


---

## Superseding live status — 2026-11-28

This section supersedes earlier statements above that the following migrations had not yet been applied. It records the current live development-project state; it does **not** authorize a production deployment or a merge to `main`.

### Batch 18 — Serialize scheduled public poll promotion

- Added a transaction-scoped advisory lock to `raye2_open_due_polls()`, so simultaneous public page requests cannot promote multiple scheduled polls before either transaction sees the other's update.
- Kept this one bounded poll-promotion function executable by `anon` and `authenticated`; it only opens one due poll when no poll is already open.
- **Verification:** CI passed on `f1778c77595c41a7fc349c93b72552e813c87435`; workflow: https://github.com/Mody2024/Creator-Fan-Hub/actions/runs/46192166815
- **Live:** migration applied successfully to the dedicated Supabase development project.

### Batch 19 — Correct invite hook payload and schema access

- Corrected the Before User Created hook to read `event.user.user_metadata.raye2_access_invite`, matching Supabase's documented hook payload. The prior `raw_user_meta_data` path would have rejected valid invitations.
- Granted `supabase_auth_admin` usage on the `public` schema and execution of the hook function when that managed role exists. The hook remains revoked from `public`, `anon`, and `authenticated`.
- Added a follow-up migration and regression assertion for the documented payload.
- **Live verification:** database introspection confirms the Auth admin role has schema usage and hook execution; anon/authenticated do not. A transaction-scoped synthetic database check confirmed an email mismatch does not consume an invite and a valid matching invite increments usage once; the transaction was rolled back.
- **CI:** full workflow passed on `4e45c01a94eb6f56017dc43990d5d058a548fa98`: repository validation (542 assertions), automated test step, TypeScript, lint, Next.js production build, and media-worker image build. Run: https://github.com/Mody2024/Creator-Fan-Hub/actions/runs/46193001874
- **Still required before signup is enforced:** enable the Postgres function as Supabase Auth's **Before User Created** hook in Authentication → Hooks, selecting `public.raye2_before_user_created`. This setting is not exposed by the connected Supabase tools, so it has not been enabled from this session. Until enabled, do not treat public signup as invite-enforced.

### Live migrations applied to the dedicated Supabase development project

The following repository migrations were applied successfully on 2026-11-28:

- `20261126120000_raye2_platform_invite_admission.sql`
- `20261126130000_raye2_private_chat_attachments.sql`
- `20261126140000_raye2_poll_realtime.sql`
- `20261126150000_raye2_notification_search_path_hardening.sql`
- `20261126160000_raye2_guard_maintenance_rpcs.sql`
- `20261128100000_raye2_poll_open_scheduler_lock.sql`
- `20261128104500_raye2_auth_hook_metadata_key_fix.sql`

The live migration ledger records all seven names. The two older YouTube migration version-ID differences described in the November 26 audit remain a separate historical ledger-reconciliation item; no history rewrite or destructive reconciliation was attempted.

### Post-migration live security checks

- Confirmed `raye2_platform_invites` exists with RLS enabled.
- Confirmed anon and authenticated roles cannot execute message-retention sweep workers; `service_role` can.
- Confirmed the bounded scheduled-poll opener remains executable by anon/authenticated as intended.
- Confirmed the Auth hook is not executable by anon/authenticated and is executable by `supabase_auth_admin`.
- Supabase Security Advisor now reports 45 RLS-enabled tables without policies and 60 anon-callable SECURITY DEFINER functions. The remaining public functions were reviewed as intentionally public read endpoints or bounded public actions (public poll voting, idea submission, watch/view progress guards, and the serialized scheduled-poll opener); do not blanket-revoke them. The 45 no-policy tables are largely RPC/service-role-only tables and need grant-level review, not automatic policy creation.
- Compromised-password protection remains disabled and needs an Auth dashboard setting change.
- These are targeted grant/function checks, not a penetration test.

### Preview / release boundary

- Vercel Preview for `development` is configured as a separate project, `creator-fan-hub-dev`, and a deployment was created for commit `4e45c01a94eb6f56017dc43990d5d058a548fa98`. The deployment was still building at the last status check; verify it reaches READY before sharing it as a current preview.
- HTTP smoke requests to `/`, `/raye2`, `/groups`, `/community`, `/events`, `/raye2/invite`, and `/creator/raye2` returned HTTP 200 on the preceding READY preview. This only verifies route responses, not signed-in workflows.
- No changes were made to `main`, the production deployment, or production Supabase configuration.
- Still outstanding: enable the Auth hook, enable compromised-password protection, complete the remaining per-function/table grant review, reconcile the historical YouTube migration ledger mismatch safely, and conduct the early-invite team's real account/device testing.


---

## Superseding owner-confirmed release snapshot — 2026-11-29

The owner confirms that Supabase Authentication's **Before User Created** hook has now been enabled. The connected Supabase tools cannot read the dashboard toggle, so this is recorded as owner-confirmed rather than independently introspected. The hook function and its grants were independently checked in the database in the previous snapshot.

### Owner decisions

- Leaked-password protection is **accepted as a known Free-plan limitation** and is not a Launch 1.0 blocker. Do not upgrade the plan or add billing to enable it.
- Early access remains invite-only, small and staged. Real account/device acceptance is assigned to the owner and invited testers.
- Continue on `development`; do not merge `main`, promote a production deployment, or change production Supabase.

### Current verified code and preview baseline

- Latest code verification: commit `f64b8eb02b2cfb78423abb624008c767152f0858`, full CI passed: https://github.com/Mody2024/Creator-Fan-Hub/actions/runs/46193163814
- Vercel Preview project: `creator-fan-hub-dev`; deployment for that commit reached `READY`.
- HTTP 200 smoke checks passed on `/`, `/raye2`, `/groups`, `/community`, `/events`, `/raye2/invite`, and `/creator/raye2`. These are route-response checks only, not signed-in journey tests.
- Vercel Preview has branch-scoped `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` entries for Git branch `development`. No secret values are recorded here.
- The current Launch 1.0 design has a PWA manifest and service worker. The worker intentionally never caches authenticated pages, chat, API or Supabase responses.

### Feature implementation clarification

The historical feature matrix and design handoff were not kept current as the implementation evolved. Do not use the old `new-design` statuses as a statement that all these features are still absent. Current code now includes, among other things:

- Paginated message history and independently paginated thread replies.
- Message edit/delete, pin/unpin, bookmark, search, attachments and voice-message recording/playback.
- Group creation, public/private membership, group topics, profile/rules controls and moderation/role operations.
- Private-call and group-voice screen-share code paths, live-only capture, participant moderation, reconnect handling, push-to-talk, hand-raise queue and recording-consent controls.
- Multi-select message polls, live result refresh and close controls.
- Platform invitation creation, listing and revocation in the admin panel.

These capabilities are implemented in code and covered by CI/source-contract tests to varying degrees; their real multi-account/device behavior is not certified until early-access acceptance.

### Remaining environment / operational blockers

- **Group voice is not operational in the current Vercel Preview yet:** `LIVEKIT_URL`, `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` entries exist but are empty for Preview and Production. The group-voice token route correctly returns a service-unavailable response when they are absent. Do not describe group voice as live-ready until a free/approved LiveKit endpoint and credentials are configured and tested. Private peer-to-peer calls use STUN and optional TURN; TURN credentials are not configured, so some restrictive NAT/network combinations may fail.
- **Self-hosted media worker is not deployed/running:** the worker image builds in CI, but no Preview service-role key is configured and no always-on worker host is attached. This is acceptable for Launch 1.0 while media upload/streaming stays Coming Soon to members; it blocks a later media release.
- Leaked-password protection remains disabled and is explicitly accepted by the owner as a non-blocking plan limitation.
- Historical YouTube migration version-ID drift remains documented. Do not rewrite the ledger or blindly replay those historical migrations.
- Security Advisor snapshot after the applied migrations: 45 RLS-enabled tables without policies (136 RLS-enabled public tables total), 60 anon-executable SECURITY DEFINER functions, 409 authenticated-executable SECURITY DEFINER functions, 22 multiple-permissive-policy warnings, and 105 unindexed foreign-key notices. These findings require scoped grant/policy/index review; they are not a justification for blanket grants, blanket revocations, or indiscriminate index creation.
- The 45 no-policy tables must continue to be checked for direct table grants; internal tables should remain RPC/service-role-only where designed.
- The current CI checks compile/build and source contracts; it does not run real browser sessions with multiple distinct accounts or verify microphone, camera, display capture, audio routing, realtime delivery, email confirmation or actual LiveKit connectivity.

### Final early-access acceptance gates

1. Confirm a newly generated invitation link can create a new account; reject missing, wrong-email, expired, revoked and exhausted tokens. Confirm invite use is consumed exactly once under concurrent attempts.
2. Test two-account DMs, group membership, private group denial, history pagination, thread replies, edit/delete, pin/bookmark, attachments, voice notes, polls, unread state and notification delivery.
3. Test private calls on two different networks/devices, including call decline/end/reconnect and screen-share start/stop. Record TURN/NAT failures separately from application failures.
4. Configure LiveKit only if group voice is to be included in this early-access round; otherwise keep group voice visibly unavailable rather than presenting a broken join control.
5. Test group role boundaries with member, moderator, group owner, platform admin and owner accounts.
6. Test Arabic/RTL and English, desktop/mobile layouts, keyboard focus and PWA installation/update/offline behavior.
7. Re-run CI on the exact candidate commit and verify the matching Preview deployment is READY before distributing invitations.

### Release status accounting

- Implemented and CI-verified: the code batches listed above, including invitation admission, messaging, voice UI/control paths, group management, polls, moderation foundations, retention worker guards, and PWA assets.
- Environment verified: Preview Supabase URL/key are present; latest Preview is READY; Supabase development migrations are applied; owner confirms the Auth hook is enabled.
- Not verified live end-to-end: all multi-account/member journeys, private-call and screen-share hardware behavior, group voice (credentials absent), email-confirmation signup with the real Auth hook, and the full EN/AR accessibility/device matrix.
- Not a Launch 1.0 blocker by owner decision: leaked-password protection on the current Free plan.
- No honest single overall completion percentage is published until each frozen acceptance gate is either CI/environment verified or accepted by early-access testers. Do not substitute the historical platform-wide percentage.
