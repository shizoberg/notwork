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
  // A webhook blocks getUpdates; remove it so the last message can be read.
  await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`);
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
