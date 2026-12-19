import assert from "node:assert/strict";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// 19 December events: Match never groups people before the event start (20:30), registrations are
// not scanned while waiting, and after the start three registered people are enough to begin.
process.env.NTW_AI_ENABLED = "false";
const sandbox = await functionSandbox({ adminPassword: "x" });
const handler = (await sandbox.load("event-network")).default;
const registry = await sandbox.load("_event-registry-store");
for (const slug of ["19-aralik-2026", "19-aralik-ankara-2026"]) {
  const event = await registry.getEvent(slug);
  const startsAt = Date.parse(event.startsAt);
  const realNow = Date.now;
  let clock = startsAt - 3 * 3600_000; // three hours before: links are shared, people register
  Date.now = () => clock;
  try {
    const call = async body => { const r = await handler(new Request("http://127.0.0.1/api/x", { method: "POST", headers: { "content-type": "application/json", origin: "http://127.0.0.1" }, body: JSON.stringify({ event: slug, ...body }) }), {}); const t = await r.text(); assert.ok(r.ok, t); return JSON.parse(t); };
    const people = [];
    for (let i = 0; i < 30; i++) people.push(await call({ action: "launchGuest", firstName: `Kişi ${i} ${slug}`, eventConsent: true, jobTitle: "T", offers: ["tasarım"] }));
    let r = await call({ action: "match", accessToken: people[0].accessToken });
    assert.equal(r.group, null);
    assert.equal(r.waitingReason, "time");
    assert.equal(Date.parse(r.startsAt), startsAt);
    sandbox.blobs.resetMetrics();
    await call({ action: "match", accessToken: people[1].accessToken });
    assert.equal(sandbox.blobs.metrics.lists, 0, "waiting polls do not scan registrations");
    // Even if an earlier test left the launch state "open", nobody is grouped before the start.
    const ctx = await sandbox.load("_event-product-context"), net = await sandbox.load("_event-network-store");
    await ctx.runWithEventRequestContext(slug, "matchlab", async () => {
      const store = net.getEventNetworkStore();
      const key = (await store.list()).blobs.map(b => b.key).find(k => k.includes(event.id) && k.endsWith("/match-launch.json"));
      if (key) await store.setJSON(key, { status: "open", participantIds: [], cursor: 0, runId: "old-test" });
    }, { allowHidden: true });
    assert.equal((await call({ action: "match", accessToken: people[3].accessToken })).group, null, "stale open state ignored before start");
    clock = startsAt - 1000;
    assert.equal((await call({ action: "match", accessToken: people[2].accessToken })).waitingReason, "time");
    clock = startsAt + 1000; // 20:30
    for (let round = 0; round < 6; round++) await Promise.all(people.map(p => call({ action: "match", accessToken: p.accessToken })));
    const results = await Promise.all(people.map(p => call({ action: "match", accessToken: p.accessToken })));
    assert.equal(results.filter(x => x.group).length, 30, "everyone grouped after the start time");
  } finally {
    Date.now = realNow;
  }
}
console.log("PASS Match waits for 20:30 on both 19 December events, without scanning while waiting, then groups everyone");
