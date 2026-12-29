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

test("ticket pages offer matching before the tickets", async () => {
  for (const path of ["/17-ocak", "/20-ocak", "/23-ocak"]) {
    const page = await html(path);
    assert.ok(page.includes("Etkinliğe kalan süre") && page.includes("gelenler anlatıyor"));
    assert.ok(page.includes('id="deneyim"') && page.includes('href="#deneyim"'));
    assert.ok(page.includes('id="primary-ticket-cta"') && page.includes('id="uygulama"'));
    assert.ok(page.indexOf('class="ep-teaser"') < page.indexOf('id="biletler"'));
    assert.equal(page.includes("uzman yorumlar"), path === "/23-ocak");
    // The sahne video: fourth in the photo row, and a button at the end of the story.
    const thumbs = page.split('class="ep-thumbs')[1].split("</aside>")[0].split("<img ");
    assert.equal(thumbs[4].includes("sahne-tanitim-poster"), path !== "/23-ocak");
    assert.equal(page.includes("Videoyu oynat"), path !== "/23-ocak");
    assert.ok(page.includes(`data-night="${path === "/23-ocak" ? "kulis" : "sahne"}"`));
  }
  assert.ok((await html("/fast")).includes('data-night="fast"'));
  assert.ok(!(await html("/9-ekim")).includes("Etkinliğe kalan süre"));
});

test("an ended test counts nobody", () => {
  browser("notwork.me");
  assert.equal(lib.ticketTestTag("/17-ocak"), "");
  lib.ticketTest.active = true; // The rest checks how a running test behaves.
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
  assert.match(lib.ticketTestTag("/17-ocak/"), /^tek-gelen:[ab]$/);
  assert.equal(lib.ticketTestTag("/23-ocak"), "");
  browser("deploy-preview-1--notworkweb.netlify.app");
  assert.equal(lib.ticketTestTag("/17-ocak"), "");
  browser("notwork.me", "?v=b");
  assert.equal(lib.ticketTestTag("/17-ocak"), "");
  for (const consent of ["necessary", ""]) {
    const kept = browser("notwork.me", "", consent);
    assert.equal(lib.ticketTestTag("/17-ocak"), "");
    assert.ok(!kept.has("notwork-test-tek-gelen"));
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
  await send("page_view", "s1", "tek-gelen:a");
  await send("page_view", "s2", "tek-gelen:b");
  await send("ticket_click", "s2", "tek-gelen:b", "17 Ocak 2027 Tek kişilik bilet");
  await send("ticket_click", "s2", "tek-gelen:b", "17 Ocak 2027 İki kişilik bilet");
  await send("page_view", "s3", "<script>");
  await send("page_view", "s4", "");
  const day = await store.summarizeDay(store.utcDateKey());
  assert.deepEqual(day.experiments, {
    "tek-gelen:a": { sessionIds: ["s1"], ticketSessionIds: [], soloSessionIds: [] },
    "tek-gelen:b": { sessionIds: ["s2"], ticketSessionIds: ["s2"], soloSessionIds: ["s2"] },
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
      { experiments: { "tek-gelen:a": group("a", seen, a), "tek-gelen:b": group("b", seen, b) } },
    ]).result;
  assert.equal(result(500, 10, 60), "wait");
  assert.equal(result(1100, 55, 88), "b");
  assert.equal(result(1100, 88, 55), "a");
  assert.equal(result(1100, 55, 60), "same");
});
