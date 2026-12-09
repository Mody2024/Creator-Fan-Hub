import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const client = readFileSync("src/app/raye2/raye2-client.tsx", "utf8");
const css = readFileSync("src/app/raye2/raye2.module.css", "utf8");

test("grouped replies can be opened in a focused thread panel", () => {
  assert.match(client, /const \[activeThreadRoot, setActiveThreadRoot\] = useState<Message \| null>\(null\)/);
  assert.match(client, /const \[activeThreadReplies, setActiveThreadReplies\] = useState<Message\[\]>\(\[\]\)/);
  assert.match(client, /\.eq\("parent_message_id", root\.id\)[\s\S]*\.order\("created_at", \{ ascending: false \}\)\.limit\(100\)/);
  assert.match(client, /message\.parent_message_id === null && messages\.some\(item => item\.parent_message_id === message\.id\)/);
  assert.match(client, /aria-label=\{isAr \? "سلسلة الردود" : "Message thread"\}/);
  assert.match(client, /Reply in thread/);
  assert.match(client, /الرد في السلسلة/);
});

test("thread panel handles empty replies, closes and resets on conversation switch", () => {
  assert.match(client, /No replies yet\. Start the conversation\./);
  assert.match(client, /لا توجد ردود بعد\. ابدأ المحادثة\./);
  assert.match(client, /historyRequestRef\.current \+= 1; setActiveThreadRoot\(null\); setHistoryHasMore\(true\); setHistoryLoading\(false\); \}, \[selectedId\]\)/);
  assert.match(client, /onClick=\{\(\) => setActiveThreadRoot\(null\)\} aria-label=\{isAr \? "إغلاق السلسلة" : "Close thread"\}>×/);
  assert.match(css, /\.threadPanel\{/);
  assert.match(css, /\.threadReplies\{/);
  assert.match(css, /\.threadReplyAction:disabled/);
});

test("conversation history can be paged backward without losing the current scroll position", () => {
  assert.match(client, /const \[historyLoading, setHistoryLoading\] = useState\(false\)/);
  assert.match(client, /const \[historyHasMore, setHistoryHasMore\] = useState\(true\)/);
  assert.match(client, /\.eq\("conversation_id", conversationId\)[\s\S]*\.order\("created_at", \{ ascending: false \}\)[\s\S]*\.limit\(PAGE_SIZE\)/);
  assert.match(client, /request = request\.lt\("created_at", oldest\)/);
  assert.match(client, /const PAGE_SIZE = 100/);
  assert.match(client, /setHistoryHasMore\(page\.length === PAGE_SIZE\)/);
  assert.match(client, /historyRequestRef\.current/);
  assert.match(client, /container\.scrollTop = previousTop \+ Math\.max\(0, container\.scrollHeight - previousHeight\)/);
  assert.match(client, /Load earlier messages/);
  assert.match(client, /تحميل الرسائل الأقدم/);
});


test("message realtime events are scoped to the open conversation and applied without a second fetch", () => {
  const subscription = client.slice(client.indexOf('table: "raye2_messages"'), client.indexOf('table: "raye2_group_members"'));
  assert.ok(subscription.includes('eventType === "DELETE"'));
  assert.ok(subscription.includes('filter: "conversation_id=eq." + selected.conversationId'));
  assert.ok(subscription.includes("const message = changed as Message"));
  assert.equal(subscription.includes('.eq("id", messageId).maybeSingle()'), false);
  assert.ok(subscription.includes("setMessages(current => current.some(item => item.id === message.id)"));
  assert.ok(subscription.includes("setPinnedMessages(current => current.filter(message => message.id !== messageId)"));
  assert.ok(subscription.includes("setThreads(current => current.map(thread =>"));
  assert.equal(subscription.includes("loadData("), false);
});

test("visible chat incrementally polls for missed Realtime inserts even when the channel says live", () => {
  const polling = client.slice(client.indexOf("// Keep the open conversation fresh"), client.indexOf("const hasUnread = currentMessages"));
  assert.ok(polling.includes('.gte("created_at", latestCreatedAt)'));
  assert.ok(polling.includes("setInterval(resume, 3500)"));
  assert.ok(polling.includes("seenMessageIds"));
  assert.equal(polling.includes('chatRealtimeStatus === "live"'), false);
});
test("message realtime updates refresh sender identity and keep unread counts conversation-aware", () => {
  const subscription = client.slice(client.indexOf('table: "raye2_messages"'), client.indexOf('table: "raye2_group_members"'));
  assert.match(subscription, /from\("member_profiles"\)/);
  assert.match(subscription, /message\.sender_id !== userId/);
  assert.match(subscription, /messageConversationId !== selected\.conversationId/);
  assert.match(subscription, /thread\.unread \+ 1/);
  assert.match(subscription, /\.order\("created_at", \{ ascending: false \}\)\.limit\(1\)\.maybeSingle\(\)/);
});


test("message realtime keeps reactions and notification inbox current without a full reload", () => {
  assert.match(client, /table: "raye2_message_reactions"/);
  assert.match(client, /setReactionCounts\(current => \(\{ \.\.\.current, \[messageId\]: counts \}\)\)/);
  assert.match(client, /setMyReactions\(current => \(\{ \.\.\.current, \[messageId\]:/);
  assert.match(client, /table: "raye2_notifications", filter: "user_id=eq\." \+ userId/);
  assert.match(client, /setNotifications\(current => \[data as NotificationItem/);
});


test("thread replies load independently of the currently loaded conversation page", () => {
  assert.match(client, /threadRepliesRequestRef\.current/);
  assert.match(client, /\.eq\("conversation_id", selected\.conversationId\)\.eq\("parent_message_id", root\.id\)/);
  assert.match(client, /\.order\("created_at", \{ ascending: false \}\)\.limit\(100\)/);
  assert.match(client, /setThreadRepliesHasMore\(page\.length === 100\)/);
  assert.match(client, /async function loadOlderThreadReplies\(\)/);
  assert.match(client, /\.lt\("created_at", oldest\)[\s\S]*\.limit\(100\)/);
  assert.match(client, /Load older replies/);
  assert.match(client, /تحميل الردود الأقدم/);
  assert.match(client, /Loading replies…/);
});

test("chat attachments use private conversation-scoped storage and signed downloads", () => {
  const migration = readFileSync("supabase/migrations/20261126130000_raye2_private_chat_attachments.sql", "utf8");
  assert.match(migration, /raye2-chat-attachments','raye2-chat-attachments',false,52428800/);
  assert.match(migration, /public\.raye2_is_conversation_member\(c\.id\)/);
  assert.match(migration, /\(storage\.foldername\(name\)\)\[2\]=\(select auth\.uid\(\)\)::text/);
  assert.match(migration, /owner_id=\(select auth\.uid\(\)\)::text/);
  assert.match(client, /reserve_nhen_media_upload", \{ p_bytes: file\.size, p_bucket: "raye2-chat-attachments" \}/);
  assert.match(client, /storage\.from\("raye2-chat-attachments"\)\.upload/);
  assert.match(client, /createSignedUrl\(path, 3600\)/);
  assert.match(client, /message\.attachment\?\.kind === "file"/);
  assert.match(client, /file\.size > \(voiceNote \? 10 : 50\) \* 1024 \* 1024/);
  assert.match(client, /setAttachmentFile\(null\)/);
});

test("voice notes record locally, enforce a compact size cap, and play from signed private URLs", () => {
  assert.match(client, /startVoiceMessageRecording/);
  assert.match(client, /navigator\.mediaDevices\.getUserMedia\(\{ audio:/);
  assert.match(client, /new MediaRecorder\(stream/);
  assert.match(client, /recorder\.start\(1000\)/);
  assert.match(client, /blob\.size > 10 \* 1024 \* 1024/);
  assert.match(client, /kind: voiceNote \? "voice_note" : "file"/);
  assert.match(client, /message\.attachment\?\.kind === "voice_note"/);
  assert.match(client, /<audio className=\{styles\.voiceMessagePlayer\} controls preload="none"/);
  assert.match(client, /stopVoiceMessageRecording/);
  assert.match(css, /voiceMessagePlayer/);
  const migration = readFileSync("supabase/migrations/20261126130000_raye2_private_chat_attachments.sql", "utf8");
  assert.match(migration, /'audio\/mp4'/);
});
