import assert from "node:assert/strict";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// "Kaydım var": the registered e-mail opens the same event registration right away (no e-mail link),
// keeps the person's identity and group, never creates a new registration, and stays per event.
process.env.NTW_AI_ENABLED = "false";
const sandbox = await functionSandbox({ adminPassword: "x" });
const handler = (await sandbox.load("event-network")).default;
const call = async (body, event = "19-aralik-2026") => {
  const r = await handler(new Request("http://127.0.0.1/api/x", { method: "POST", headers: { "content-type": "application/json", origin: "http://127.0.0.1" }, body: JSON.stringify({ event, ...body }) }), { ip: "10.0.0.1" });
  const t = await r.text(); return { status: r.status, data: r.ok ? JSON.parse(t) : t, cookie: r.headers.get("set-cookie") };
};
const ada = await call({ action: "launchGuest", firstName: "Ada Test", email: "Ada.Test@Example.org", eventConsent: true, jobTitle: "Tasarımcı", offers: ["tasarım"] });
assert.equal(ada.status, 201);
const before = await call({ action: "people", accessToken: ada.data.accessToken });
const peopleCount = before.data.people.length;

const signIn = await call({ action: "launchEmailSignIn", email: "  ada.test@example.ORG " });
assert.equal(signIn.status, 200, signIn.data);
assert.equal(signIn.data.participant.id, ada.data.participant.id, "same registration");
assert.notEqual(signIn.data.accessToken, ada.data.accessToken, "fresh session token");
assert.match(signIn.cookie, /^launch_device_19-aralik-2026=/);
const me = await call({ action: "launchDeviceResume", accessToken: signIn.data.accessToken });
assert.equal(me.status, 200);
assert.equal(me.data.participant.id, ada.data.participant.id);
assert.equal((await call({ action: "launchDeviceResume", accessToken: ada.data.accessToken })).status, 200, "old phone keeps working");

const unknown = await call({ action: "launchEmailSignIn", email: "kimse@example.org" });
assert.equal(unknown.status, 404);
assert.equal((await call({ action: "people", accessToken: ada.data.accessToken })).data.people.length, peopleCount, "no registration created");
assert.equal((await call({ action: "launchEmailSignIn", email: "gecersiz" })).status, 400);
assert.equal((await call({ action: "launchEmailSignIn", email: "ada.test@example.org" }, "19-aralik-ankara-2026")).status, 404, "other event: separate registrations");
// A removed registration: an old phone's session is rejected instead of showing the old profile.
const ctx = await sandbox.load("_event-product-context"), net = await sandbox.load("_event-network-store");
await ctx.runWithEventRequestContext("19-aralik-2026", "matchlab", async () => {
  const store = net.getEventNetworkStore();
  const key = (await store.list()).blobs.map(b => b.key).find(k => k.endsWith(`/participants/${ada.data.participant.id}.json`));
  const row = await store.get(key, { type: "json" });
  await store.setJSON(key, { ...row, participant: { ...row.participant, status: "excluded" } });
}, { allowHidden: true });
const stale = await call({ action: "me", accessToken: ada.data.accessToken });
assert.equal(stale.status, 401, "old phone must sign in again");
assert.match(stale.data, /Etkinlik oturumu gerekli/);
assert.equal((await call({ action: "launchEmailSignIn", email: "ada.test@example.org" })).status, 404);
console.log("PASS direct e-mail sign-in: same registration and fresh session, case-insensitive, unknown e-mail 404, per event");
