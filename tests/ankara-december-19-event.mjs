import assert from "node:assert/strict";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// 19 December Ankara copy: anyone registers on the spot, Wordcloud, Match and Rota work,
// Five stays off, and data never leaks into the 19-aralik-2026 İzmir event.
const sandbox = await functionSandbox({ adminPassword: "local-test" });
const handler = (await sandbox.load("event-network")).default;
const registry = await sandbox.load("_event-registry-store");
const event = "19-aralik-ankara-2026";
async function call(input, slug = event) {
  const response = await handler(new Request("http://127.0.0.1/api/test", { method: "POST",
    headers: { "content-type": "application/json", origin: "http://127.0.0.1" }, body: JSON.stringify({ event: slug, ...input }) }), {});
  const text = await response.text();
  return { status: response.status, data: response.ok ? JSON.parse(text) : text };
}
const seeded = await registry.getEvent(event);
assert.equal(seeded.id, "evt_19_aralik_ankara_2026");
assert.equal(seeded.location.city, "Ankara");
assert.equal(seeded.products.five.enabled, false);
assert.equal(seeded.products.wordcloud.enabled, true);
assert.equal(seeded.products.matchlab.enabled, true);

const entered = [];
for (const [i, firstName] of ["Ada Ankara", "Bora Ankara", "Cem Ankara", "Derya Ankara"].entries()) {
  const r = await call({ action: "launchGuest", firstName, email: `ankara-${i}@example.org`, eventConsent: true,
    jobTitle: "Tasarımcı", intro: "Merhaba", offers: ["tasarım"] });
  assert.equal(r.status, 201, r.data);
  entered.push(r.data);
}
assert.equal((await call({ action: "launchGuest", firstName: "Tekrar", email: "ankara-0@example.org", eventConsent: true })).status, 409,
  "Same email registers once");
assert.equal((await call({ action: "launchGuest", firstName: "Onaysız" })).status, 400, "Consent required");

const [a, b, c] = entered;
const send = { action: "routeChat", accessToken: a.accessToken, targetId: b.participant.id, message: "Kapıda buluşalım", clientMessageId: "m1" };
assert.equal((await call(send)).status, 200);
assert.equal((await call({ action: "routeInbox", accessToken: b.accessToken })).data.unread, 1);
assert.equal((await call({ action: "routeChat", accessToken: c.accessToken, targetId: a.participant.id })).data.messages.length, 0);
assert.equal((await call({ action: "people", accessToken: a.accessToken })).status, 200);

// Isolation from İzmir: tokens, Five actions and e-mail index do not cross events.
assert.notEqual((await call(send, "19-aralik-2026")).status, 200);
assert.equal((await call({ action: "encounters", accessToken: a.accessToken })).status, 403);
assert.equal((await call({ action: "launchGuest", firstName: "Aynı Kişi", email: "ankara-0@example.org", eventConsent: true }, "19-aralik-2026")).status, 201);
console.log("PASS 19 Aralık Ankara: on-the-spot registration, one entry per e-mail, Rota chat, Five off, isolation from İzmir");
