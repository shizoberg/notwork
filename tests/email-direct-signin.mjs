import assert from "node:assert/strict";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// "Kaydım var": typing a registered e-mail never opens a session. Only a one-time link does, and it
// keeps the person's identity, works once, and never creates a new registration.
process.env.NTW_AI_ENABLED = "false";
const sandbox = await functionSandbox({ adminPassword: "x" });
const handler = (await sandbox.load("event-network")).default;
const call = async (body, event = "19-aralik-2026") => {
  const r = await handler(
    new Request("http://127.0.0.1/api/x", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://127.0.0.1" },
      body: JSON.stringify({ event, ...body }),
    }),
    { ip: "10.0.0.1" },
  );
  const t = await r.text();
  return { status: r.status, data: r.ok ? JSON.parse(t) : t, cookie: r.headers.get("set-cookie") };
};
const ada = await call({
  action: "launchGuest",
  firstName: "Ada Test",
  email: "Ada.Test@Example.org",
  eventConsent: true,
  jobTitle: "Tasarımcı",
  offers: ["tasarım"],
});
assert.equal(ada.status, 201);
const direct = await call({ action: "launchEmailSignIn", email: "ada.test@example.org" });
assert.equal(direct.status, 400, "typing an e-mail is not a sign-in");
assert.equal(direct.cookie, null);
const unknown = await call({ action: "launchSignIn", email: "kimse@example.org" });
assert.deepEqual(
  [unknown.status, unknown.data],
  [200, { ok: true }],
  "does not reveal who is registered",
);

const ctx = await sandbox.load("_event-product-context"),
  net = await sandbox.load("_event-network-store");
const inEvent = (fn) =>
  ctx.runWithEventRequestContext("19-aralik-2026", "matchlab", fn, { allowHidden: true });
const link = async () =>
  (
    await inEvent(() =>
      net.createLaunchRecovery(net.getEventNetworkStore(), ada.data.participant.id),
    )
  ).path.split("#sign-in=")[1];
const token = await link();
const signIn = await call({ action: "launchSignInComplete", accessToken: token });
assert.equal(signIn.status, 200, signIn.data);
assert.equal(signIn.data.participant.id, ada.data.participant.id, "same registration");
assert.match(signIn.cookie, /^launch_device_19-aralik-2026=/);
assert.equal(
  (await call({ action: "launchSignInComplete", accessToken: token })).status,
  401,
  "link works once",
);
assert.equal(
  (await call({ action: "launchDeviceResume", accessToken: ada.data.accessToken })).status,
  200,
  "old phone keeps working",
);

// A removed registration: an old phone's session is rejected instead of showing the old profile.
const lateToken = await link();
await inEvent(async () => {
  const store = net.getEventNetworkStore();
  const key = (await store.list()).blobs
    .map((b) => b.key)
    .find((k) => k.endsWith(`/participants/${ada.data.participant.id}.json`));
  const row = await store.get(key, { type: "json" });
  await store.setJSON(key, { ...row, participant: { ...row.participant, status: "excluded" } });
});
const stale = await call({ action: "me", accessToken: ada.data.accessToken });
assert.equal(stale.status, 401, "old phone must sign in again");
assert.equal((await call({ action: "launchSignInComplete", accessToken: lateToken })).status, 401);
await sandbox.cleanup();
console.log(
  "PASS event sign-in: no session from an e-mail alone, single-use link, same registration",
);
