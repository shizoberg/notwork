import assert from "node:assert/strict";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// Members-only 19 December event: guests are refused, signed-in members enter with their own identity,
// Match and Rota work, and data never leaks into the original 19-aralik-2026 event.
const sandbox = await functionSandbox({ adminPassword: "local-test" });
const handler = (await sandbox.load("event-network")).default;
const members = await sandbox.load("_member-profile-store");
const registry = await sandbox.load("_event-registry-store");
const event = "notwork-uyeler-2026";
async function call(input, { cookie = "", slug = event } = {}) {
  const headers = { "content-type": "application/json", origin: "http://127.0.0.1" };
  if (cookie) headers.cookie = `notwork_profile_session=${encodeURIComponent(cookie)}`;
  const response = await handler(new Request("http://127.0.0.1/api/test", { method: "POST", headers, body: JSON.stringify({ event: slug, ...input }) }), {});
  const text = await response.text();
  return { status: response.status, data: response.ok ? JSON.parse(text) : text };
}
const seeded = await registry.getEvent(event);
assert.equal(seeded.slug, event);
assert.equal(seeded.products.five.enabled, false);
assert.equal(seeded.products.wordcloud.enabled, false);
assert.equal(seeded.products.matchlab.enabled, true);

const guest = await call({ action: "launchGuest", firstName: "Misafir Kişi", eventConsent: true });
assert.equal(guest.status, 401, "Guests without a notwork session must be refused");
assert.equal((await call({ action: "launchGuest", firstName: "Sahte", eventConsent: true }, { cookie: "invalid-token" })).status, 401);
assert.equal((await call({ action: "register", firstName: "A", lastName: "B", email: "x@example.org", eventConsent: true })).status, 401);

const sessions = [];
for (const [i, name] of ["Ada Üye", "Bora Üye", "Cem Üye", "Derya Üye"].entries()) {
  const email = `uye-${i}@example.org`;
  const account = await members.createAdminMemberProfile({ name, email });
  const login = await members.loginMemberProfile(email, account.credentials[0].temporaryPassword);
  sessions.push({ name, email, token: login.token });
}
const entered = [];
for (const s of sessions) {
  // Form values are ignored: identity always comes from the member session.
  const r = await call({ action: "launchGuest", firstName: "Başka Biri", email: "baska@example.org", eventConsent: true,
    jobTitle: "Tasarımcı", intro: "Merhaba", offers: ["tasarım"] }, { cookie: s.token });
  assert.equal(r.status, 201, r.data);
  assert.equal([r.data.profile.firstName, r.data.profile.lastName].join(" ").trim(), s.name);
  entered.push(r.data);
}
const again = await call({ action: "launchGuest", firstName: "x", eventConsent: true }, { cookie: sessions[0].token });
assert.equal(again.status, 409, "One registration per member");

const [a, b, c] = entered;
const send = { action: "routeChat", accessToken: a.accessToken, targetId: b.participant.id, message: "Kapıda buluşalım", clientMessageId: "m1" };
assert.equal((await call(send)).status, 200);
assert.equal((await call({ action: "routeInbox", accessToken: b.accessToken })).data.unread, 1);
assert.equal((await call({ action: "routeChat", accessToken: c.accessToken, targetId: a.participant.id })).data.messages.length, 0);
const people = await call({ action: "people", accessToken: a.accessToken });
assert.equal(people.status, 200, people.data);

// Isolation from the original İzmir event and its Five-only actions.
assert.notEqual((await call(send, { slug: "19-aralik-2026" })).status, 200);
assert.equal((await call({ action: "encounters", accessToken: a.accessToken })).status, 403);
const original = await call({ action: "launchGuest", firstName: "İzmir Misafir", eventConsent: true }, { slug: "19-aralik-2026" });
assert.equal(original.status, 201, "Original event keeps guest entry");
console.log("PASS members-only event: guests refused, member identity enforced, one entry per member, Rota chat, isolation from 19-aralik-2026");
