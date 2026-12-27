import { normalizeEmail } from "../../src/lib/email.ts";
import { createHash, randomUUID } from "node:crypto";
import { denyAdmin } from "./_admin-auth.mjs";
import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";
import { notify } from "./_telegram.mjs";

// notwork ön başvuru: tarihsiz, davetli girişimciler etkinliği.
const store = () => getStore({ name: "pre-applications", consistency: "strong" });
const stages = ["fikir", "mvp", "ilk-musteriler", "buyume", "yatirim-aldi"];
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\r\t]+/g, " ").trim().slice(0, max) : "");
export default async (request: Request) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (Number(request.headers.get("content-length") || 0) > 20_000) return new Response("Çok uzun", { status: 413 });
  try {
    const input = (await request.json()) as Record<string, unknown>;
    if (input.action === "list") {
      const denied = await denyAdmin(request);
      if (denied) return denied;
      const { blobs } = await store().list({ prefix: "applications/" });
      const rows = (await Promise.all(blobs.map((b) => store().get(b.key, { type: "json" })))).filter(Boolean);
      return Response.json({ rows }, { headers: { "cache-control": "no-store, private" } });
    }
    const name = clean(input.name, 80), email = normalizeEmail(clean(input.email, 120));
    const row = {
      id: randomUUID(),
      event: "girisimciler",
      name,
      email,
      phone: clean(input.phone, 30),
      city: clean(input.city, 40),
      title: clean(input.title, 100),
      company: clean(input.company, 100),
      stage: stages.includes(String(input.stage)) ? String(input.stage) : "",
      sector: clean(input.sector, 80),
      work: clean(input.work, 1200),
      need: clean(input.need, 600),
      link: clean(input.link, 200),
      consent: input.consent === true,
      marketing: input.marketing === true,
      createdAt: new Date().toISOString(),
    };
    if (row.company.length < 2) return new Response("Girişiminin adını yaz", { status: 400 });
    if (!row.stage) return new Response("Girişiminin aşamasını seç", { status: 400 });
    if (name.length < 2) return new Response("Adını yaz", { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return new Response("Geçerli bir e-posta yaz", { status: 400 });
    if (row.work.length < 10) return new Response("Girişimini biraz anlat", { status: 400 });
    if (!row.consent) return new Response("Aydınlatma metnini onayla", { status: 400 });
    // One record per e-mail: a second submission updates the first.
    const key = "applications/" + createHash("sha256").update(email).digest("hex").slice(0, 32) + ".json";
    await store().setJSON(key, row);
    await notify(`🚀 Yeni ön başvuru\n${row.name} · ${row.company} (${row.stage})\n${row.title}${row.sector ? " · " + row.sector : ""}${row.city ? " · " + row.city : ""}\n${row.email}${row.phone ? " · " + row.phone : ""}\n\n${row.work}${row.need ? "\n\nİhtiyaç: " + row.need : ""}${row.link ? "\n" + row.link : ""}`);
    await notify(`🚀 Yeni ön başvuru\n${row.name} · ${row.company} (${row.stage})\n${row.title}${row.sector ? " · " + row.sector : ""}${row.city ? " · " + row.city : ""}\n${row.email}${row.phone ? " · " + row.phone : ""}\n\n${row.work}${row.need ? "\n\nİhtiyaç: " + row.need : ""}${row.link ? "\n" + row.link : ""}`);
    return Response.json({ ok: true }, { headers: { "cache-control": "no-store, private" } });
  } catch {
    return new Response("Başvuru alınamadı", { status: 400 });
  }
};

export const config: Config = { path: "/api/pre-application" };
