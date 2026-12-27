import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// Admin passwords, member cards, contact visibility and event registrations.
process.env.NTW_AI_ENABLED = "false";
process.env.GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_SECRET = "test-only";
process.env.GMAIL_TOKEN_ENCRYPTION_KEY = randomBytes(32).toString("base64");
const mails = [];
globalThis.fetch = async (url, init) => {
  const { hostname } = new URL(url);
  const body = String(init?.body || "");
  if (hostname === "oauth2.googleapis.com") return Response.json({ access_token: "test" });
  if (hostname === "gmail.googleapis.com") {
    const raw = Buffer.from(JSON.parse(body).raw, "base64url").toString();
    const text = Buffer.from(raw.split("base64\r\n\r\n")[1].split("--")[0], "base64").toString();
    mails.push({ to: raw.match(/^To: (.+)$/m)[1].trim(), text });
    return Response.json({ id: "mail" + mails.length });
  }
  throw new Error("Network blocked: " + hostname);
};
const s = await functionSandbox({ adminPassword: "RightAdminTest27!" });
const load = async (name) => (await s.load(name)).default;
const members = await load("networking-members"),
  member = await load("member-profile"),
  net = await load("event-network");
const store = await s.load("_member-profile-store");
const call = async (fn, body, headers = {}, method = "POST") => {
  const r = await fn(
    new Request("https://notwork.test/api/x", {
      method,
      headers: { "content-type": "application/json", ...headers },
      body: body && JSON.stringify(body),
    }),
    { ip: "10.0.0.1" },
  );
  const text = await r.text();
  return {
    status: r.status,
    data: r.ok ? JSON.parse(text) : text,
    cookie: (r.headers.get("set-cookie") || "").split(";")[0],
  };
};
const long = "a".repeat(150),
  photoDataUrl = "data:image/png;base64," + Buffer.from("test").toString("base64");
const signUp = (name, email) =>
  call(member, {
    action: "register",
    name,
    email,
    password: "Parola12345",
    attendedEventClaim: "21-agustos-2026",
    introduction: long,
    lookingFor: long,
    canHelpWith: long,
    consent: true,
    photoDataUrl,
    phone: "555",
  });
const directory = async (cookie) => (await call(members, undefined, { cookie }, "GET")).data;

// --- Admin endpoints answer nobody without a session; admin-security.mjs tests signing in.
const adminEndpoints = [
  "event-registry-admin",
  "privacy-purge",
  "stage-application",
  "contacts-admin",
  "networking-admin",
  "five-admin",
  "member-profiles-admin",
  "pre-application",
  "event-poll",
  "event-flow-admin",
  "announcements-admin",
  "event-network-admin",
  "event-wordcloud-admin",
  "post-event-survey",
  "analytics-admin",
  "analytics-rollup",
  "kulis",
  "event-reviews",
];
const adminAction = { "event-poll": "admin", "event-reviews": "findByNames" };
for (const [i, name] of adminEndpoints.entries()) {
  const fn = await load(name),
    body = { action: adminAction[name] || "list", event: "19-aralik-2026", password: "RightAdminTest27!" };
  assert.equal(
    (await call(fn, body, { "x-nf-client-connection-ip": "10.1.0." + i })).status,
    401,
    name,
  );
}
const startup = await load("startup-applications");
assert.equal(
  (
    await startup(
      new Request("https://notwork.test/api/x?action=list", {
        method: "POST",
        body: '{"password":"RightAdminTest27!"}',
      }),
      {},
    )
  ).status,
  401,
);
// --- Member cards: anyone may add one, nobody may replace one.
const victim = await signUp("Asil Uye", "asil@example.org");
assert.equal(victim.status, 201);
const card = (extra) =>
  call(members, {
    name: "Baska Biri",
    title: "x",
    username: "yeni-kart",
    email: "baska@example.org",
    ...extra,
  });
assert.equal((await card({ username: "asil-uye" })).status, 409);
assert.equal((await card({ email: "ASIL@example.org" })).status, 409);
assert.equal((await card({ username: "../profiles/x" })).status, 400);
const memberId = (await directory("")).find((row) => row.username === "asil-uye").id;
assert.equal((await card({ id: memberId })).status, 201);
assert.notEqual(
  (await directory("")).find((row) => row.username === "yeni-kart").id,
  memberId,
  "ids are chosen by the server",
);
// Even a card that was already replaced before this fix cannot move the login to another address.
const cards = s.blobs.getStore({ name: "networking-members" });
const good = await cards.get("members/asil-uye.json");
await cards.setJSON("members/asil-uye.json", {
  ...good,
  id: "attacker",
  email: "saldirgan@example.org",
});
await store.syncVerifiedEventMembers();
let profiles = await store.listMemberProfiles();
assert.equal(profiles.find((row) => row.username === "asil-uye").email, "asil@example.org");
assert.notEqual(profiles.find((row) => row.email === "saldirgan@example.org").username, "asil-uye");
// An admin-approved e-mail change keeps the card id, so it still moves; the new address is unproven.
await cards.setJSON("members/asil-uye.json", { ...good, email: "yeni-asil@example.org" });
await store.syncVerifiedEventMembers();
profiles = await store.listMemberProfiles();
assert.equal(profiles.find((row) => row.username === "asil-uye").email, "yeni-asil@example.org");

// --- Contacts: a badge is not enough, the address must be proven by its owner.
const stranger = await signUp("Yeni Kisi", "yeni@example.org");
const contactOf = async (cookie) =>
  (await directory(cookie)).find((row) => row.username === "asil-uye").email;
assert.equal(await contactOf(stranger.cookie), "");
const gmail = await s.load("_gmail");
await gmail
  .mailStore()
  .setJSON("connection.json", { email: gmail.sender, refreshToken: gmail.seal("test") });
const mailedToken = (name) =>
  new URL(mails.at(-1).text.match(/https:\S+/)[0]).searchParams.get(name);
assert.equal(
  (await call(member, { action: "requestEmailVerification" }, { cookie: stranger.cookie })).status,
  200,
);
assert.equal(mails.at(-1).to, "yeni@example.org");
const verify = mailedToken("verify");
assert.equal(
  (await call(member, { action: "verifyEmail", verifyToken: verify })).status,
  401,
  "needs a session",
);
assert.equal(
  (await call(member, { action: "verifyEmail", verifyToken: verify }, { cookie: victim.cookie }))
    .status,
  400,
  "another member's session cannot use it",
);
assert.equal(await contactOf(stranger.cookie), "");
assert.equal(
  (await call(member, { action: "verifyEmail", verifyToken: verify }, { cookie: stranger.cookie }))
    .status,
  200,
);
assert.equal(await contactOf(stranger.cookie), "yeni-asil@example.org");
assert.equal(
  (await call(member, { action: "verifyEmail", verifyToken: verify }, { cookie: stranger.cookie }))
    .status,
  400,
  "link works once",
);

// --- Event registration: an e-mail alone never yields an existing person's session.
const event = "21-agustos-2026";
const register = (extra, cookie = "") =>
  call(
    net,
    {
      action: "register",
      firstName: "Mert",
      lastName: "Y",
      offers: ["networking"],
      attendedEvent: event,
      needs: "n",
      needTag: "networking",
      eventConsent: true,
      ...extra,
    },
    { cookie },
  );
const mert = await register({ email: "mert@example.org" });
assert.equal(mert.status, 201, mert.data);
const hijack = await register({ email: "mert@example.org", firstName: "Eve" });
assert.equal(hijack.status, 409);
assert.equal(
  (await call(net, { action: "me", accessToken: mert.data.accessToken })).data.profile.firstName,
  "Mert",
  "unchanged",
);
assert.equal(
  (
    await register({
      email: "mert@example.org",
      accessToken: mert.data.accessToken,
      firstName: "Mertcan",
    })
  ).status,
  201,
  "own token may update",
);
// The owner gets back in with a password reset, which also proves the address.
assert.equal(
  (await call(member, { action: "requestPasswordReset", email: "mert@example.org" })).status,
  200,
);
assert.equal(
  (
    await call(member, {
      action: "completePasswordReset",
      resetToken: mailedToken("reset"),
      newPassword: "YeniParola123",
    })
  ).status,
  200,
);
const back = await call(member, {
  action: "login",
  identity: "mert@example.org",
  password: "YeniParola123",
});
const resumed = await call(net, { action: "resume" }, { cookie: back.cookie });
assert.equal(resumed.status, 200, resumed.data);
assert.equal(resumed.data.participant.id, mert.data.participant.id);
// A registration made while signed in can be resumed by the same member without another mail.
const nil = await signUp("Nil Deneme", "nil@example.org");
assert.equal(
  (await register({ email: "nil@example.org", firstName: "Nil" }, nil.cookie)).status,
  201,
);
assert.equal((await call(net, { action: "resume" }, { cookie: nil.cookie })).status, 200);

// Capital letters keep pointing to the same mailbox: tr-TR lower-casing once made "ı" out of "I".
const capital = await signUp("Ilgaz Deneme", "ILGAZ@EXAMPLE.ORG");
assert.equal(capital.data.profile.email, "ilgaz@example.org");
const login = (identity, password = "Parola12345") =>
  call(member, { action: "login", identity, password });
assert.equal((await login("Ilgaz@Example.org")).status, 200);
// An account stored with the broken spelling can sign in, is not duplicated, and gets its reset mail.
const memberStore = s.blobs.stores.get("notwork-member-profiles");
const legacyKey = `profiles/${capital.data.username}.json`;
const { data: legacy } = memberStore.rows.get(legacyKey);
await memberStore.setJSON(legacyKey, { ...legacy, email: "ılgaz@example.org" });
assert.equal((await login("ILGAZ@example.org")).status, 200);
assert.equal((await signUp("Ilgaz Deneme", "ilgaz@example.org")).status, 400);
assert.equal(
  (await call(member, { action: "requestPasswordReset", email: "ILGAZ@example.org" })).status,
  200,
);
assert.equal(mails.at(-1).to, "ilgaz@example.org");

await s.cleanup();
console.log("PASS auth hardening: admin limit, member cards, proven contacts, event sessions");
