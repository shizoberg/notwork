import { createHash } from "node:crypto";
import type { Config } from "@netlify/functions";
import { adminChatId, claimParticipantLink, sendTelegram } from "./_telegram.mjs";
import { applicationsReport, dailySummary, eventsReport, surveyReport } from "./_admin-reports.mjs";

// Telegram sends every bot message here. The secret header proves the call came from Telegram.
export const webhookSecret = () =>
  createHash("sha256").update("ntw-webhook:" + (process.env.TELEGRAM_BOT_TOKEN || "")).digest("hex").slice(0, 48);

const help = "Komutlar:\n/rapor · genel özet\n/basvurular · ön başvurular\n/anket · anket sonuçları\n/etkinlikler · etkinlik kayıtları";

export default async (request: Request) => {
  if (request.method !== "POST" || !process.env.TELEGRAM_BOT_TOKEN) return new Response("ok");
  if (request.headers.get("x-telegram-bot-api-secret-token") !== webhookSecret()) return new Response("Yetkisiz", { status: 401 });
  try {
    const update = (await request.json()) as { message?: { chat?: { id: number }; text?: string } };
    const chat = String(update.message?.chat?.id || "");
    const text = (update.message?.text || "").trim();
    if (!chat) return new Response("ok");
    const admin = chat === (await adminChatId());
    if (text.startsWith("/start")) {
      const code = text.split(/\s+/)[1] || "";
      const linked = code ? await claimParticipantLink(code, chat) : null;
      await sendTelegram(
        chat,
        linked
          ? `✅ ${linked.eventTitle} bildirimleri açıldı. Duyurular, tanışma istekleri ve mesajlar buraya gelecek.`
          : admin
            ? "👋 Admin paneli hazır.\n" + help
            : "Merhaba! Bildirim almak için etkinlik sayfasındaki “Telegram'dan bildirim al” düğmesine dokun.",
      );
    } else if (admin) {
      const cmd = text.split(/[\s@]/)[0].toLowerCase();
      const reply =
        cmd === "/basvurular" ? await applicationsReport(10)
        : cmd === "/anket" ? await surveyReport()
        : cmd === "/etkinlikler" ? await eventsReport()
        : cmd === "/rapor" ? await dailySummary()
        : help;
      await sendTelegram(chat, reply);
    } else {
      await sendTelegram(chat, "Bu bot yalnızca bildirim gönderir. Mesajlarını notwork etkinlik sayfasından yanıtlayabilirsin.");
    }
  } catch {
    /* always 200 so Telegram does not retry forever */
  }
  return new Response("ok");
};

export const config: Config = { path: "/api/telegram-webhook" };
