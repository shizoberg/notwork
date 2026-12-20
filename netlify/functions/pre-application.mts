import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";

// notwork ön başvuru: 20 Ocak Ankara, 24 Ocak İzmir, Futurebuilders özel girişimci etkinliği.
const store = () => getStore({ name: "pre-applications", consistency: "strong" });
const passwordHash =
  process.env.ADMIN_PASSWORD_HASH || "bffc46786cfaa3b08499a75d77b037dff9a14f362ab183f72e2ea7bcce0454ee";
export const preApplicationEvents: Record<string, string> = {
  "20-ocak-ankara-2027": "20 Ocak · Ankara",
  "24-ocak-izmir-2027": "24 Ocak · İzmir",
  "futurebuilders-2027": "Futurebuilders · davetli girişimciler",
};
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\r\t]+/g, " ").trim().slice(0, max) : "");
function validPassword(value: unknown) {
  if (typeof value !== "string") return false;
  const a = Buffer.from(createHash("sha256").update(value).digest("hex")), b = Buffer.from(passwordHash);
  return a.length === b.length && timingSafeEqual(a, b);
}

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
    const events = (Array.isArray(input.events) ? input.events : []).filter((e): e is string => typeof e === "string" && e in preApplicationEvents);
    const name = clean(input.name, 80), email = clean(input.email, 120).toLowerCase();
    const row = {
      id: randomUUID(),
      events: [...new Set(events)],
      name,
      email,
      phone: clean(input.phone, 30),
      city: clean(input.city, 40),
      title: clean(input.title, 100),
      company: clean(input.company, 100),
      work: clean(input.work, 1200),
      link: clean(input.link, 200),
      consent: input.consent === true,
      marketing: input.marketing === true,
      createdAt: new Date().toISOString(),
    };
    if (!row.events.length) return new Response("En az bir etkinlik seç", { status: 400 });
    if (name.length < 2) return new Response("Adını yaz", { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return new Response("Geçerli bir e-posta yaz", { status: 400 });
    if (row.work.length < 10) return new Response("Yaptığın işleri biraz anlat", { status: 400 });
    if (!row.consent) return new Response("Aydınlatma metnini onayla", { status: 400 });
    // One record per e-mail: a second submission updates the first.
    const key = "applications/" + createHash("sha256").update(email).digest("hex").slice(0, 32) + ".json";
    await store().setJSON(key, row);
    return Response.json({ ok: true }, { headers: { "cache-control": "no-store, private" } });
  } catch {
    return new Response("Başvuru alınamadı", { status: 400 });
  }
};

export const config: Config = { path: "/api/pre-application" };
