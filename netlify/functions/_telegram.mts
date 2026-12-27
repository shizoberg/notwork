import { normalizeEmail } from "../../src/lib/email.ts";
import { createHash, randomBytes } from "node:crypto";
import { getStore } from "@netlify/blobs";

// Site notifications to the organizer's Telegram. Silent no-op until TELEGRAM_BOT_TOKEN is set
// and the chat is linked (see telegram-link.mts). Never throws and never delays a request by more than 3s.
const store = () => getStore({ name: "telegram-notify", consistency: "strong" });
let chatCache: { id: string; at: number } | null = null;

async function chatId() {
  if (process.env.TELEGRAM_CHAT_ID) return process.env.TELEGRAM_CHAT_ID;
  if (chatCache && Date.now() - chatCache.at < 60_000) return chatCache.id;
  const saved = (await store().get("chat.json", { type: "json" }).catch(() => null)) as { id?: string } | null;
  chatCache = { id: saved?.id || "", at: Date.now() };
  return chatCache.id;
}

export async function linkTelegramChat() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { ok: false, reason: "TELEGRAM_BOT_TOKEN tanımlı değil" };
  const me = (await (await fetch(`https://api.telegram.org/bot${token}/getMe`)).json()) as { ok: boolean; result?: { username: string }; description?: string };
  if (!me.ok) return { ok: false, reason: "Token geçersiz: " + (me.description || "Telegram reddetti") };
  const bot = "@" + me.result!.username;
  const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates`);
  const data = (await res.json()) as { result?: { message?: { chat?: { id: number; title?: string; first_name?: string } } }[] };
  const chat = [...(data.result || [])].reverse().find((u) => u.message?.chat)?.message?.chat;
  if (!chat) return { ok: false, bot, reason: "Bota henüz mesaj atılmamış" };
  await store().setJSON("chat.json", { id: String(chat.id), linkedAt: new Date().toISOString() });
  chatCache = null;
  await notify("✅ notwork bildirimleri bu sohbete bağlandı.");
  return { ok: true, bot, chat: chat.title || chat.first_name || "sohbet" };
}

export async function notify(text: string) {
  try {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) return;
    const chat = await chatId();
    if (!chat) return;
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text: text.slice(0, 3900), disable_web_page_preview: true }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    /* notifications must never break the site */
  }
}

// ---- Participants: each person links their own Telegram from the event page (deep link + Start). ----
const eventKey = (prefix: string) => createHash("sha256").update(prefix).digest("hex").slice(0, 24);
const userKey = (prefix: string, participantId: string) => `users/${eventKey(prefix)}/${participantId}.json`;
let botName = "";

export async function botUsername() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return "";
  if (botName) return botName;
  const me = (await (await fetch(`https://api.telegram.org/bot${token}/getMe`)).json().catch(() => ({}))) as { result?: { username?: string } };
  botName = me.result?.username || "";
  return botName;
}

// A one-time code the logged-in participant carries to the bot; the bot never trusts a typed e-mail.
export async function createParticipantLink(prefix: string, participantId: string, eventTitle: string) {
  const name = await botUsername();
  if (!name) return { url: "" };
  const code = randomBytes(12).toString("base64url");
  await store().setJSON(`pending/${code}.json`, { prefix, participantId, eventTitle, until: Date.now() + 30 * 60_000 });
  const linked = !!(await store().get(userKey(prefix, participantId), { type: "json" }).catch(() => null));
  return { url: `https://t.me/${name}?start=${code}`, linked };
}

export async function claimParticipantLink(code: string, chatId: string) {
  const pending = (await store().get(`pending/${code}.json`, { type: "json" }).catch(() => null)) as
    | { prefix: string; participantId: string; eventTitle: string; until: number }
    | null;
  if (!pending || pending.until < Date.now()) return null;
  await store().setJSON(userKey(pending.prefix, pending.participantId), { chatId, linkedAt: new Date().toISOString() });
  await store().delete(`pending/${code}.json`);
  return pending;
}

async function send(chat: string, text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !chat) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text: text.slice(0, 3900), disable_web_page_preview: true }),
    signal: AbortSignal.timeout(3000),
  }).catch(() => undefined);
}
export const sendTelegram = send;

export async function notifyParticipants(prefix: string, participantIds: string[], text: string) {
  try {
    if (!process.env.TELEGRAM_BOT_TOKEN) return;
    await Promise.all(
      [...new Set(participantIds)].slice(0, 50).map(async (pid) => {
        const row = (await store().get(userKey(prefix, pid), { type: "json" }).catch(() => null)) as { chatId?: string } | null;
        if (row?.chatId) await send(row.chatId, text);
      }),
    );
  } catch {
    /* never break the site */
  }
}

// Event-wide announcement: every linked participant of that event.
export async function notifyEvent(prefix: string, text: string) {
  try {
    if (!process.env.TELEGRAM_BOT_TOKEN) return;
    const { blobs } = await store().list({ prefix: `users/${eventKey(prefix)}/` });
    for (let i = 0; i < blobs.length; i += 20)
      await Promise.all(
        blobs.slice(i, i + 20).map(async (b) => {
          const row = (await store().get(b.key, { type: "json" }).catch(() => null)) as { chatId?: string } | null;
          if (row?.chatId) await send(row.chatId, text);
        }),
      );
  } catch {
    /* never break the site */
  }
}

export async function adminChatId() {
  return chatId();
}

// Simplest link: the person types the e-mail they registered with; every event where that
// e-mail has a live registration is linked to this chat. (Organizer's choice: event-to-event use.)
export async function linkByEmail(rawEmail: string, chatId: string) {
  const email = normalizeEmail(rawEmail);
  const net = getStore({ name: "event-network", consistency: "strong" });
  const { directories } = await net.list({ prefix: "events/", directories: true });
  const linked: string[] = [];
  for (const dir of directories || []) {
    const prefix = `${dir.replace(/\/$/, "")}/live/matchlab`;
    type Reg = { participant?: { id: string; status: string }; profile?: { attendedEvent?: string } };
    // Event-night guests are found through the e-mail index; full sign-ups by their profile key.
    let reg = (await net.get(`${prefix}/profiles/${encodeURIComponent(email)}.json`, { type: "json" }).catch(() => null)) as Reg | null;
    if (!reg) {
      const index = (await net.get(`${prefix}/guest-email-index/${createHash("sha256").update(email).digest("hex")}.json`, { type: "json" }).catch(() => null)) as { id?: string } | null;
      if (index?.id) reg = (await net.get(`${prefix}/participants/${index.id}.json`, { type: "json" }).catch(() => null)) as Reg | null;
    }
    if (!reg?.participant || reg.participant.status !== "registered") continue;
    await store().setJSON(userKey(prefix, reg.participant.id), { chatId, linkedAt: new Date().toISOString(), via: "email" });
    linked.push(reg.profile?.attendedEvent || dir.replace(/^events\/evt_|\/$/g, "").replace(/_/g, " "));
  }
  return linked;
}
