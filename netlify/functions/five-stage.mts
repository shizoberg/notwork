import type { Config } from "@netlify/functions";
import { createHash } from "node:crypto";
import { encounters, fiveStage } from "./_encounters.mjs";
import { getEventNetworkDatasetInfo, getEventNetworkStore } from "./_event-network-store.mjs";
import { runWithEventRequestContext } from "./_event-product-context.mjs";
import { readAtomicState } from "./_atomic-state.mjs";

// Public, read-only Five results for the venue screen (İzmir 19 December only).
const stageEvents = ["19-aralik-2026"];
// Results link for the organizer (?sonuc=<key>): shows scores without opening the admin panel. Only the hash is stored.
const revealHash = "cd5da0fa58c31ddde253c44d9b5cc99d48b00a352b5e378cef3a5ebf543d0314";
// Organizer launch link (POST, ?baslat=<key>): creates the tables without the admin panel.
const launchHash = "a79f8bddfc36ba9a4cc4aaa16dc2a50d452a163ec4add215531139623edd9111";
const canLaunch = (key: string) => !!key && createHash("sha256").update(key).digest("hex") === launchHash;
const canReveal = (key: string) => !!key && createHash("sha256").update(key).digest("hex") === revealHash;
const cache = new Map<string, { expiresAt: number; value: Promise<unknown> }>();

export default async (request: Request) => {
  if (request.method === "POST") {
    const url = new URL(request.url);
    const event = url.searchParams.get("event") || "";
    if (!stageEvents.includes(event) || !canLaunch(url.searchParams.get("baslat") || "")) return new Response("Yetkisiz", { status: 401 });
    const body = (await request.json().catch(() => ({}))) as { ideal?: number; points?: unknown[] };
    return runWithEventRequestContext(event, "matchlab", async () => {
      const { keyPrefix } = getEventNetworkDatasetInfo();
      const store = getEventNetworkStore();
      // Match: ask every phone to move to a new group (shown as a pop-up on the next poll).
      if (url.searchParams.get("islem") === "yeniden-eslestir") {
        const call = { at: Date.now() };
        await store.setJSON(keyPrefix + "/rematch-call.json", call);
        return Response.json(call);
      }
      const read = async () => (await (await encounters(store, keyPrefix, { op: "read" }, null)).json()) as { revision: number };
      if (url.searchParams.get("islem") === "durum") {
        // Organizer progress check: per team how far they are (no names, notes or answers).
        const admin = (await (await encounters(store, keyPrefix, { op: "read" }, null)).json()) as {
          mode: string; poll: string; tables?: Array<{ number: number; name: string; members: Array<{ arrived?: boolean }>; progress?: number[]; project?: string[]; pictures?: Record<string, string>; writer?: string; solution?: string }>;
        };
        return Response.json({
          mode: admin.mode, poll: admin.poll,
          tables: (admin.tables || []).map((t) => ({
            number: t.number, name: t.name, members: t.members.length,
            arrived: t.members.filter((m) => m.arrived).length,
            cards: (t.progress || []).reduce((n, v) => n + v, 0),
            projectFields: (t.project || []).length,
            pictures: Object.keys(t.pictures || {}).length,
            noteTaker: !!t.writer, submitted: !!t.solution,
          })),
        });
      }
      if (url.searchParams.get("islem") === "metinler") {
        // Organizer export of what people wrote about each other, with every name and id removed.
        const five = (await readAtomicState(store, keyPrefix + "/encounters-v1.json", () => ({ rounds: [] }))) as {
          rounds?: { tables?: { cards?: Record<string, { text: string }[]>; ids?: string[] }[] }[];
        };
        const cards: string[] = [];
        for (const r of five.rounds || []) for (const t of r.tables || []) for (const list of Object.values(t.cards || {})) for (const c of list) if (c?.text) cards.push(c.text);
        const { getDatabase } = await import("@netlify/database");
        const { rows } = await getDatabase().pool.query(
          "SELECT state FROM ntw_atomic_state WHERE key LIKE $1",
          [keyPrefix.replace(/[\\%_]/g, "\\$&") + "/threads/%"],
        );
        const messages: string[] = [];
        for (const row of rows as { state: { messages?: { text: string }[] } }[]) for (const m of row.state?.messages || []) if (m?.text) messages.push(m.text);
        const intro = (await readAtomicState(store, keyPrefix + "/introductions-v1.json", () => ({ requests: {} }))) as {
          requests?: Record<string, { message?: string; place?: string }>;
        };
        const requests = Object.values(intro.requests || {});
        const notes = requests.map((r) => r.message || "").filter(Boolean);
        const places = requests.map((r) => r.place || "").filter(Boolean);
        return Response.json({ cards, threads: rows.length, messages, requests: requests.length, notes, places }, { headers: { "cache-control": "no-store, private" } });
      }
      if (url.searchParams.get("islem") === "ekran")
        return encounters(store, keyPrefix, { op: "focus", focus: url.searchParams.get("hedef") || "", revision: (await read()).revision }, null);
      if (url.searchParams.get("islem") === "oylama-ac")
        return encounters(store, keyPrefix, { op: "openVote", revision: (await read()).revision }, null);
      if (url.searchParams.get("islem") === "taslaklari-gonder")
        return encounters(store, keyPrefix, { op: "sendDrafts", revision: (await read()).revision }, null);
      if (url.searchParams.get("islem") === "tasi") {
        const move = body as { number?: number; name?: string; info?: string };
        return encounters(store, keyPrefix, { op: "relocate", revision: (await read()).revision, number: move.number, name: move.name, info: move.info }, null);
      }
      // Optional meeting points and team size, then create the tables in one step.
      if (Array.isArray(body.points)) {
        const saved = await encounters(store, keyPrefix, { op: "points", revision: (await read()).revision, ideal: body.ideal ?? 4, points: body.points }, null);
        if (!saved.ok) return saved;
      }
      return encounters(store, keyPrefix, { op: "launch", revision: (await read()).revision }, null);
    }, { allowHidden: true });
  }
  if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });
  const url = new URL(request.url);
  const event = url.searchParams.get("event") || "";
  if (!stageEvents.includes(event)) return new Response("Bu etkinlik için Five ekranı yok", { status: 404 });
  const picture = url.searchParams.get("picture") || "";
  if (picture && !/^[a-f0-9-]{36}$/.test(picture)) return new Response("Geçersiz görsel", { status: 400 });
  try {
    return await runWithEventRequestContext(event, "matchlab", async () => {
      const { keyPrefix } = getEventNetworkDatasetInfo();
      const store = getEventNetworkStore();
      if (picture) {
        const image = await fiveStage(store, keyPrefix, picture, canReveal(url.searchParams.get("sonuc") || ""));
        if (typeof image !== "string") return new Response("Görsel yok", { status: 404 });
        const [, base64] = image.split(",");
        return new Response(Buffer.from(base64 || "", "base64"), {
          // A picture id never changes content: let browsers and Netlify's CDN keep it.
          headers: {
            "content-type": "image/jpeg",
            "cache-control": "public, max-age=31536000, immutable",
            "netlify-cdn-cache-control": "public, max-age=31536000, immutable",
          },
        });
      }
      // Every screen polls every few seconds: share one state read per instance for 2.5 s.
      if (canReveal(url.searchParams.get("sonuc") || ""))
        return Response.json(await fiveStage(store, keyPrefix, undefined, true), { headers: { "cache-control": "no-store" } });
      const now = Date.now();
      let hit = cache.get(keyPrefix);
      if (!hit || hit.expiresAt <= now) {
        if (cache.size > 16) cache.clear();
        hit = { expiresAt: now + 2500, value: fiveStage(store, keyPrefix) };
        cache.set(keyPrefix, hit);
        hit.value.catch(() => cache.delete(keyPrefix));
      }
      return Response.json(await hit.value, { headers: { "cache-control": "no-store" } });
    }, { allowHidden: true });
  } catch {
    return new Response("Five ekranı yüklenemedi", { status: 500 });
  }
};

export const config: Config = { path: "/api/event-products/five-stage" };
