import { createHash } from "node:crypto";
import type { Config } from "@netlify/functions";
import { linkTelegramChat, notify } from "./_telegram.mjs";

// Organizer only (?anahtar=<launch key>): links the last chat that messaged the bot, or sends a test.
const launchHash = "a79f8bddfc36ba9a4cc4aaa16dc2a50d452a163ec4add215531139623edd9111";
export default async (request: Request) => {
  const url = new URL(request.url);
  const key = url.searchParams.get("anahtar") || "";
  if (!key || createHash("sha256").update(key).digest("hex") !== launchHash) return new Response("Yetkisiz", { status: 401 });
  if (url.searchParams.get("islem") === "test") {
    await notify("🔔 notwork test bildirimi");
    return Response.json({ ok: true });
  }
  return Response.json(await linkTelegramChat());
};
export const config: Config = { path: "/api/telegram-link" };
