import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";
import { notify } from "./_telegram.mjs";

// "Sahneye çık" applications: people who want to tell their failure story on the notwork stage.
const store = () => getStore({ name: "stage-applications", consistency: "strong" });
const passwordHash = process.env.ADMIN_PASSWORD_HASH || "bffc46786cfaa3b08499a75d77b037dff9a14f362ab183f72e2ea7bcce0454ee";
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\r\t]+/g, " ").trim().slice(0, max) : "");
const validPassword = (v: unknown) => {
  if (typeof v !== "string") return false;
  const a = Buffer.from(createHash("sha256").update(v).digest("hex")), b = Buffer.from(passwordHash);
  return a.length === b.length && timingSafeEqual(a, b);
};

export default async (request: Request) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (Number(request.headers.get("content-length") || 0) > 20_000) return new Response("Çok uzun", { status: 413 });
  try {
    const input = (await request.json()) as Record<string, unknown>;
    if (input.action === "list") {
      if (!validPassword(input.password)) return new Response("Yetkisiz erişim", { status: 401 });
      const { blobs } = await store().list({ prefix: "applications/" });
      const rows = (await Promise.all(blobs.map((b) => store().get(b.key, { type: "json" })))).filter(Boolean);
      return Response.json({ rows }, { headers: { "cache-control": "no-store, private" } });
    }
    const row = {
      id: randomUUID(),
      name: clean(input.name, 80),
      email: clean(input.email, 120).toLowerCase(),
      phone: clean(input.phone, 30),
      title: clean(input.title, 100),
      story: clean(input.story, 2000),
      link: clean(input.link, 200),
      consent: input.consent === true,
      createdAt: new Date().toISOString(),
    };
    if (row.name.length < 2) return new Response("Adını yaz", { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) return new Response("Geçerli bir e-posta yaz", { status: 400 });
    if (row.story.length < 30) return new Response("Hikâyeni biraz daha anlat", { status: 400 });
    if (!row.consent) return new Response("Aydınlatma metnini onayla", { status: 400 });
    const key = "applications/" + createHash("sha256").update(row.email).digest("hex").slice(0, 32) + ".json";
    await store().setJSON(key, row);
    await notify(`🎤 Sahneye çıkmak istiyor\n${row.name}${row.title ? " · " + row.title : ""}\n${row.email}${row.phone ? " · " + row.phone : ""}\n\n${row.story}${row.link ? "\n" + row.link : ""}`);
    return Response.json({ ok: true }, { headers: { "cache-control": "no-store, private" } });
  } catch {
    return new Response("Başvuru alınamadı", { status: 400 });
  }
};

export const config: Config = { path: "/api/stage-application" };
