// Run after npm run build. No network, payment or live analytics requests.
import assert from "node:assert/strict";
import test from "node:test";
import handler from "../.output/server/_ssr/ssr.mjs";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
import { biletimgoTickets, formatLira } from "../src/lib/biletimgo-tickets.ts";

function render(path) {
  return handler.fetch(
    new Request(`https://notwork.me${path}`, { headers: { accept: "text/html" } }),
    {},
    {},
  );
}

for (const [path, slug, singleId, duoId, price, pair] of [
  ["/17-ocak", "sahne-izmir", 81168, 81172, 850, 1500],
  ["/20-ocak", "sahne-ankara", 81170, 81173, 600, 1100],
  ["/23-ocak", "kulis-izmir", 81169, 81171, 600, 1100],
]) {
  for (const [option, id, total] of [
    ["single", singleId, price],
    ["duo", duoId, pair],
  ]) {
    test(`${path} · ${option} · direct checkout and matching tracking`, async () => {
      const response = await render(
        path + (option === "duo" ? "?bilet=duo&utm_source=whatsapp" : ""),
      );
      assert.equal(response.status, 200);
      const html = await response.text();
      const cta = html.match(/<a [^>]*id="primary-ticket-cta"[^>]*>/)?.[0] || "";
      assert.ok(
        cta.includes(
          `href="https://www.biletimgo.com/bilet-detay-notwork-${slug}-${path.slice(1)}-${id}"`,
        ),
      );
      assert.ok(cta.includes(`data-meta-ticket-option="${option}"`));
      assert.ok(cta.includes(`data-meta-ticket-price="${total}"`));
      assert.ok(cta.includes('data-analytics="ticket_click"'));
      assert.ok(html.includes(`Kişi başı ${formatLira(pair / 2)}`));
      assert.ok(html.includes(`${formatLira(2 * price - pair)} indirimli`));
      assert.equal(
        html.includes(`İki ayrı bilet ${formatLira(2 * price)} tutar.`),
        option === "duo",
      );
      assert.equal(html.includes("Bir içecek dahil"), path === "/17-ocak");
      assert.ok(html.includes("Etkinlik kuralları"));
      const invite = html.match(/href="https:\/\/wa.me\/\?text=([^"]+)"/)?.[1];
      if (option === "duo") {
        assert.ok(
          decodeURIComponent(invite).includes(
            `https://notwork.me${path}?bilet=duo&utm_source=whatsapp&utm_campaign=ikili_bilet#biletler`,
          ),
        );
      } else assert.equal(invite, undefined);
    });
  }
}

test("legacy Kulis link points at the correct date", async () => {
  const response = await render("/24-ocak");
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("location"), "/23-ocak");
});

test("equal or higher price never gets a savings badge", () => {
  for (const price of [1200, 1250]) {
    const [, duo] = biletimgoTickets({
      slug: "test",
      single: { price: 600, id: 1 },
      duo: { price, id: 2 },
    });
    assert.equal(duo.badge, undefined);
    assert.equal(duo.comparison, undefined);
  }
});

test("count two outbound clicks in one session once, separately for each page", async () => {
  const sandbox = await functionSandbox();
  try {
    const { summarizeEvents } = await sandbox.load("_analytics-store");
    const event = {
      timestamp: "2026-12-24T12:00:00Z",
      path: "/17-ocak",
      sessionId: "a",
      type: "ticket_click",
      label: "",
      target: "",
      source: "",
      campaign: "",
      value: 0,
      referrer: "",
      device: "mobile",
    };
    const { pageMetrics } = summarizeEvents("2026-12-24", [
      event,
      event,
      { ...event, sessionId: "b", type: "page_view" },
      { ...event, path: "/23-ocak", sessionId: "b" },
    ]);
    assert.equal(pageMetrics["/17-ocak"].ticketClicks, 2);
    assert.equal(pageMetrics["/17-ocak"].sessionIds.length, 2);
    assert.deepEqual(pageMetrics["/17-ocak"].ticketSessionIds, ["a"]);
    assert.deepEqual(pageMetrics["/23-ocak"].ticketSessionIds, ["b"]);
  } finally {
    await sandbox.cleanup();
  }
});

test("the short ticket page sells the same tickets at the same prices", async () => {
  for (const day of ["17-ocak", "20-ocak", "23-ocak"]) {
    const full = await (await render(`/${day}`)).text();
    const short = await (await render(`/bilet-sade/${day}`)).text();
    const checkout = /https:\/\/www\.biletimgo\.com\/bilet-detay-[a-z0-9-]+/;
    assert.equal(short.match(checkout)[0], full.match(checkout)[0]);
    assert.ok(short.includes("iptal ve iade yok") && short.includes("noindex"));
  }
  const missing = await render("/bilet-sade/olmayan");
  await missing.text(); // An unread page keeps the process open for two minutes.
  assert.equal(missing.status, 404);
});
