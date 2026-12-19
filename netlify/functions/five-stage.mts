import type { Config } from "@netlify/functions";
import { fiveStage } from "./_encounters.mjs";
import { getEventNetworkDatasetInfo, getEventNetworkStore } from "./_event-network-store.mjs";
import { runWithEventRequestContext } from "./_event-product-context.mjs";

// Public, read-only Five results for the venue screen (İzmir 19 December only).
const stageEvents = ["19-aralik-2026"];
const cache = new Map<string, { expiresAt: number; value: Promise<unknown> }>();

export default async (request: Request) => {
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
        const image = await fiveStage(store, keyPrefix, picture);
        if (typeof image !== "string") return new Response("Görsel yok", { status: 404 });
        const [, base64] = image.split(",");
        return new Response(Buffer.from(base64 || "", "base64"), {
          headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=3600" },
        });
      }
      // Every screen polls every few seconds: share one state read per instance for 2.5 s.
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
