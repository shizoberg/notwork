// Run after npm run build. The ticket page A/B test: split, counting and result. In memory only.
import assert from "node:assert/strict";
import test from "node:test";
import handler from "../.output/server/_ssr/ssr.mjs";
import { functionSandbox } from "./helpers/function-sandbox.mjs";

const sandbox = await functionSandbox();
test.after(() => sandbox.cleanup());
const lib = await sandbox.loadLib("ticket-test");
const html = async (path) =>
  (
    await handler.fetch(
      new Request(`https://notwork.me${path}`, { headers: { accept: "text/html" } }),
      {},
      {},
    )
  ).text();

function browser(hostname, search = "", consent = "accepted") {
  const kept = new Map();
  if (consent) kept.set("notwork-cookie-consent-v1", JSON.stringify({ status: consent }));
  globalThis.window = {
    location: { hostname, search },
    localStorage: {
      getItem: (key) => kept.get(key) ?? null,
      setItem: (key, value) => kept.set(key, value),
    },
  };
  return kept;
}
test.afterEach(() => delete globalThis.window);

test("both versions keep the price, terms and every part of the page", async () => {
  for (const path of ["/17-ocak", "/20-ocak", "/23-ocak"]) {
    const [long, short, shown] = await Promise.all([
      html(`${path}?v=a`),
      html(`${path}?v=b`),
      html(path),
    ]);
    for (const page of [long, short]) {
      for (const text of [
        'id="primary-ticket-cta"',
        "İptal, iade ve değişiklik yok",
        "Etkinliğe kalan süre",
        "gelenler anlatıyor",
        "o akşam ne olacak?",
        "tek geliyorsan hiç dert etme",
      ])
        assert.ok(page.includes(text), `${path} ${text}`);
      assert.equal(page.includes("uzmandan ikinci yorum"), path === "/23-ocak");
    }
    assert.ok(short.includes("ep-fold") && !short.includes("ep-thumbs"));
    assert.ok(!long.includes("ep-fold") && long.includes("ep-thumbs"));
    assert.ok(!shown.includes("ep-fold"), "the server sends the current page");
  }
  assert.ok(!(await html("/9-ekim")).includes("Etkinliğe kalan süre"));
});

test("a stopped test counts nobody", () => {
  browser("notwork.me");
  lib.ticketTest.active = false;
  assert.equal(lib.ticketTestTag("/17-ocak"), "");
  lib.ticketTest.active = true;
});

test("visitors split evenly and keep their group", () => {
  let b = 0;
  for (let i = 0; i < 4000; i += 1) {
    browser("notwork.me");
    const first = lib.ticketVariant();
    assert.equal(lib.ticketVariant(), first);
    if (first === "b") b += 1;
  }
  assert.ok(b > 1800 && b < 2200, String(b));
});

test("counts only consenting visitors of the tested pages on the live site", () => {
  browser("notwork.me");
  assert.match(lib.ticketTestTag("/17-ocak/"), /^kisa-metin:[ab]$/);
  assert.equal(lib.ticketTestTag("/19-aralik"), "");
  browser("deploy-preview-1--notworkweb.netlify.app");
  assert.equal(lib.ticketTestTag("/17-ocak"), "");
  browser("notwork.me", "?v=b");
  assert.equal(lib.ticketTestTag("/17-ocak"), "");
  for (const consent of ["necessary", ""]) {
    const kept = browser("notwork.me", "", consent);
    assert.equal(lib.ticketTestTag("/17-ocak"), "");
    assert.ok(!kept.has("notwork-test-kisa-metin"));
  }
});

test("events are stored with their group and counted once per session", async () => {
  const { default: receive } = await sandbox.load("analytics-event");
  const store = await sandbox.load("_analytics-store");
  const send = (type, sessionId, experiment, label = "") =>
    receive(
      new Request("https://notwork.me/api/analytics/event", {
        method: "POST",
        body: JSON.stringify({ type, sessionId, experiment, label, path: "/17-ocak" }),
      }),
    );
  await send("page_view", "s1", "kisa-metin:a");
  await send("page_view", "s2", "kisa-metin:b");
  await send("ticket_click", "s2", "kisa-metin:b", "17 Ocak 2027 Tek kişilik bilet");
  await send("ticket_click", "s2", "kisa-metin:b", "17 Ocak 2027 İki kişilik bilet");
  await send("page_view", "s3", "<script>");
  await send("page_view", "s4", "");
  const day = await store.summarizeDay(store.utcDateKey());
  assert.deepEqual(day.experiments, {
    "kisa-metin:a": { sessionIds: ["s1"], ticketSessionIds: [], soloSessionIds: [] },
    "kisa-metin:b": { sessionIds: ["s2"], ticketSessionIds: ["s2"], soloSessionIds: ["s2"] },
  });
  assert.equal(day.pageMetrics["/17-ocak"].sessionIds.length, 4);
  const report = lib.ticketTestReport([day, day, {}]);
  assert.deepEqual(
    [report.a.visitors, report.b.visitors, report.b.clicked, report.result],
    [1, 1, 1, "wait"],
  );
});

test("a winner needs enough visitors and a clear gap", () => {
  const group = (name, seen, clicked) => ({
    sessionIds: Array.from({ length: seen }, (_, i) => name + i),
    ticketSessionIds: Array.from({ length: clicked }, (_, i) => name + i),
    soloSessionIds: [],
  });
  const result = (seen, a, b) =>
    lib.ticketTestReport([
      { experiments: { "kisa-metin:a": group("a", seen, a), "kisa-metin:b": group("b", seen, b) } },
    ]).result;
  assert.equal(result(500, 10, 60), "wait");
  assert.equal(result(1100, 55, 88), "b");
  assert.equal(result(1100, 88, 55), "a");
  assert.equal(result(1100, 55, 60), "same");
});
