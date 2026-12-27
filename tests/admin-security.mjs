import assert from "node:assert/strict";
import { createHash, createHmac, randomBytes, scryptSync } from "node:crypto";
import test from "node:test";
import { functionSandbox } from "./helpers/function-sandbox.mjs";

// Signing in to the panel, what ends a session, and that every admin endpoint asks for one.
const password = "RightAdminTest27!";
const site = "https://notwork.me";
const sandbox = await functionSandbox({ adminPassword: password });
test.after(() => sandbox.cleanup());
const firstHash = process.env.ADMIN_PASSWORD_HASH;
const session = (await sandbox.load("admin-session")).default;
const minute = 60_000;

let now = Date.now();
const realNow = Date.now;
Date.now = () => now;
test.after(() => (Date.now = realNow));

const request = (body, { headers = {}, origin = site, url = `${site}/api/x`, method = "POST" } = {}) =>
  new Request(url, {
    method,
    headers: { ...(origin && { origin }), ...headers },
    ...(method === "POST" && { body: JSON.stringify(body) }),
  });
const from = (ip) => ({ "x-nf-client-connection-ip": ip });
const login = (secret = password, ip = "10.0.0.1", extra = {}) =>
  session(request({ action: "login", password: secret, ...extra }, { headers: from(ip) }));
const cookieOf = (response) => response.headers.get("set-cookie").split(";")[0];
const signIn = async (...args) => {
  const response = await login(...args);
  assert.equal(response.status, 200, await response.clone().text());
  return cookieOf(response);
};
const ask = (cookie, body, options = {}) =>
  session(request(body, { ...options, headers: { cookie, ...options.headers } }));
const signedIn = async (cookie) => (await (await ask(cookie, { action: "status" })).json()).authenticated;

// Path, a harmless action, and the action that also needs the password again.
const endpoints = {
  "event-registry-admin": ["list"],
  "privacy-purge": ["list", { dryRun: false }],
  "stage-application": ["list"],
  "startup-applications": ["list"],
  "contacts-admin": ["list", { action: "export" }],
  "networking-admin": ["list", { action: "delete", username: "yok" }],
  "five-admin": ["list"],
  "member-profiles-admin": ["list", { action: "issueCredentials" }],
  "pre-application": ["list"],
  "event-poll": ["admin"],
  "event-flow-admin": ["get"],
  "announcements-admin": ["get", { action: "send" }],
  "event-network-admin": ["list"],
  "event-wordcloud-admin": ["list"],
  "post-event-survey": ["list"],
  "analytics-admin": ["list"],
  "analytics-rollup": ["list"],
  kulis: ["list", { action: "clear", confirm: "SİL" }],
  "event-reviews": ["findByNames", { action: "delete", id: "yok" }],
};
const callEndpoint = async (name, body, options) =>
  (await sandbox.load(name)).default(
    request(
      { event: "19-aralik-2026", ...body },
      name === "startup-applications" ? { url: `${site}/api/x?action=list`, ...options } : options,
    ),
    {},
  );

test("every admin endpoint refuses callers without a session, even with the right password", async () => {
  for (const [name, [action]] of Object.entries(endpoints)) {
    for (const headers of [{}, { cookie: `__Host-notwork_admin=${"A".repeat(43)}` }]) {
      const response = await callEndpoint(name, { action, password }, { headers });
      assert.equal(response.status, 401, name);
      assert.equal(response.headers.get("x-admin-auth"), "session", name);
    }
  }
});

test("every admin endpoint refuses a signed-in browser that another site sends", async () => {
  const cookie = await signIn();
  for (const [name, [action]] of Object.entries(endpoints))
    for (const origin of ["https://evil.example", null]) {
      const response = await callEndpoint(name, { action }, { origin, headers: { cookie } });
      assert.equal(response.status, 403, `${name} ${origin}`);
    }
});

test("a signed-in admin gets in", async () => {
  const cookie = await signIn();
  for (const [name, [action]] of Object.entries(endpoints)) {
    const response = await callEndpoint(name, { action }, { headers: { cookie } });
    assert.ok(![401, 403, 503].includes(response.status), `${name} ${response.status}`);
  }
});

test("sensitive actions need the password again after ten minutes", async () => {
  const cookie = await signIn();
  now += 11 * minute;
  for (const [name, [, sensitive]] of Object.entries(endpoints)) {
    if (!sensitive) continue;
    const response = await callEndpoint(name, sensitive, { headers: { cookie } });
    assert.equal(response.status, 403, name);
    assert.equal(response.headers.get("x-admin-auth"), "verify", name);
  }
  assert.equal((await ask(cookie, { action: "verify", password: "wrong" })).status, 401);
  assert.equal((await ask(cookie, { action: "verify", password })).status, 200);
  const cleared = await callEndpoint("kulis", endpoints.kulis[1], { headers: { cookie } });
  assert.equal(cleared.status, 200);
  const { audit } = await (await ask(cookie, { action: "overview" })).json();
  assert.ok(audit.some((row) => row.kind === "action"));
  assert.ok(audit.every((row) => !row.ip.includes("10.0.0.1")), "addresses are shortened");
});

test("the cookie is out of reach of scripts and other sites, and the token is not stored", async () => {
  const response = await login();
  const cookie = response.headers.get("set-cookie");
  for (const part of ["__Host-notwork_admin=", "; Path=/", "; HttpOnly", "; Secure", "; SameSite=Strict"])
    assert.ok(cookie.includes(part), part);
  assert.equal(response.headers.get("cache-control"), "no-store, private");
  const token = cookieOf(response).split("=")[1];
  const store = sandbox.blobs.getStore({ name: "admin-auth" });
  const { blobs } = await store.list();
  assert.ok(blobs.some(({ key }) => key === "admin-auth/sessions.json"));
  for (const { key } of blobs) {
    const saved = JSON.stringify(await store.get(key, { type: "json" }));
    assert.ok(!saved.includes(token), key);
  }
});

test("signing out ends the session on the server", async () => {
  const cookie = await signIn();
  assert.equal(await signedIn(cookie), true);
  const response = await ask(cookie, { action: "logout" });
  assert.match(response.headers.get("set-cookie"), /=; .*Max-Age=0/);
  assert.equal(await signedIn(cookie), false);
  assert.equal((await callEndpoint("kulis", { action: "list" }, { headers: { cookie } })).status, 401);
});

test("one admin can close the other sessions", async () => {
  const [mine, other] = [await signIn(), await signIn()];
  assert.equal((await ask(mine, { action: "endOthers" })).status, 200);
  assert.equal(await signedIn(mine), true);
  assert.equal(await signedIn(other), false);
});

test("sessions end after 30 idle minutes and after 8 hours at the latest", async () => {
  const idle = await signIn();
  now += 29 * minute;
  assert.equal((await callEndpoint("kulis", { action: "list" }, { headers: { cookie: idle } })).status, 200);
  now += 29 * minute;
  assert.equal(await signedIn(idle), true, "use keeps it open");
  now += 31 * minute;
  assert.equal(await signedIn(idle), false);

  const busy = await signIn();
  for (let passed = 0; passed < 8 * 60 - 20; passed += 20) {
    now += 20 * minute;
    assert.equal((await callEndpoint("kulis", { action: "list" }, { headers: { cookie: busy } })).status, 200);
  }
  now += 20 * minute;
  assert.equal(await signedIn(busy), false);
});

test("five wrong passwords close the address for 15 minutes, also for guesses sent at once", async () => {
  const guesses = await Promise.all(Array.from({ length: 12 }, (_, i) => login(`wrong${i}`, "10.0.1.1")));
  const statuses = guesses.map(({ status }) => status);
  assert.equal(statuses.filter((status) => status === 401).length, 5);
  assert.equal(statuses.filter((status) => status === 429).length, 7);
  assert.equal((await login(password, "10.0.1.1")).status, 429, "the right password too");
  assert.equal((await login(password, "10.0.1.2")).status, 200, "other addresses are unaffected");
  now += 16 * minute;
  assert.equal((await login(password, "10.0.1.1")).status, 200);

  for (let i = 0; i < 5; i++) await login("wrong", `2001:db8:1:2::${i + 1}`);
  assert.equal((await login(password, "2001:db8:1:2:9::9")).status, 429, "one IPv6 network is one address");
});

test("the sign-in address only takes small JSON posts from our own page", async () => {
  const body = { action: "login", password };
  assert.equal((await session(request(body, { origin: "https://evil.example" }))).status, 403);
  assert.equal((await session(request(body, { origin: null }))).status, 403);
  assert.equal((await session(request(body, { method: "GET" }))).status, 405);
  assert.equal((await session(request({ ...body, extra: "x".repeat(5000) }))).status, 413);
  for (const odd of [null, 5, ["x"], { a: 1 }, "x".repeat(600)])
    assert.equal((await login(odd, "10.0.2.1")).status, 401 , JSON.stringify(odd)?.slice(0, 20));
});

test("a new password ends old sessions; scrypt works and no password means closed", async () => {
  const cookie = await signIn();
  const salt = randomBytes(16);
  const next = "Yeni-Uzun-Şifre-2027";
  const key = scryptSync(next.normalize("NFKC"), salt, 32, { N: 16384, r: 8, p: 1 });
  process.env.ADMIN_PASSWORD_HASH = `scrypt:16384:8:1:${salt.toString("base64url")}:${key.toString("base64url")}`;
  assert.equal(await signedIn(cookie), false);
  assert.equal((await login(password, "10.0.3.1")).status, 401);
  const fresh = await signIn(next.normalize("NFD"), "10.0.3.1");
  assert.equal((await (await ask(fresh, { action: "overview" })).json()).strongHash, true);
  for (const broken of ["", "plain-text", "scrypt:1:1"]) {
    process.env.ADMIN_PASSWORD_HASH = broken;
    assert.equal((await login(broken, "10.0.3.2")).status, 503);
    assert.equal(await signedIn(fresh), false);
  }
  process.env.ADMIN_PASSWORD_HASH = firstHash;
});

test("the second step wants a current code and takes each code once", async () => {
  process.env.ADMIN_TOTP_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  try {
    // RFC 6238 test secret, so this code generator is independent of the one being tested.
    const code = (time) => {
      const counter = Buffer.alloc(8);
      counter.writeBigUInt64BE(BigInt(Math.floor(time / 30_000)));
      const digest = createHmac("sha1", "12345678901234567890").update(counter).digest();
      return String((digest.readUInt32BE(digest[19] & 15) & 0x7fffffff) % 1e6).padStart(6, "0");
    };
    now = 1_111_111_109_000;
    assert.equal(code(now), "081804", "RFC 6238 test vector");
    assert.equal((await login(password, "10.0.4.1")).status, 401, "password alone");
    assert.equal((await login(password, "10.0.4.1", { code: code(now - 5 * minute) })).status, 401, "old code");
    assert.equal((await login(password, "10.0.4.1", { code: code(now) })).status, 200);
    assert.equal((await login(password, "10.0.4.1", { code: code(now) })).status, 401, "same code again");
    now += minute;
    assert.equal((await login(password, "10.0.4.1", { code: code(now) })).status, 200);
  } finally {
    delete process.env.ADMIN_TOTP_SECRET;
    now = realNow();
  }
});

test("admin pages allow only their own scripts and cannot be framed or cached", async () => {
  const { secureAdminResponse } = await sandbox.loadLib("admin-headers");
  const { isAdminPath } = await sandbox.loadLib("admin-path");
  const page = `<html><script>let a = 1;\0</script><script src="/x.js"></script></html>`;
  const response = await secureAdminResponse(
    new Request(`${site}/admin`),
    new Response(page, { headers: { "content-type": "text/html; charset=utf-8" } }),
  );
  assert.equal(await response.text(), page);
  const policy = response.headers.get("content-security-policy");
  // Browsers read NUL as U+FFFD before they compare the hash.
  const hash = createHash("sha256").update("let a = 1;\uFFFD").digest("base64");
  assert.ok(policy.includes(`script-src 'self' 'sha256-${hash}';`), policy);
  assert.ok(policy.includes("frame-ancestors 'none'"));
  assert.ok(!/script-src[^;]*unsafe/.test(policy));
  assert.equal(response.headers.get("cache-control"), "no-store, private");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  for (const path of ["/admin", "/admin/", "/adminlaunch", "/kulis-panel", "/on-basvuru-admin", "/launch-space-kontrol", "/notwork-izmir", "/notwork-ankara", "/notwork-munih"])
    assert.equal(isAdminPath(path), true, path);
  for (const path of ["/", "/networking", "/kulis", "/launch-space"]) assert.equal(isAdminPath(path), false, path);
});
