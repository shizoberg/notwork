import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// 19 December panels: own organizer accounts plus the shared notwork account as fallback,
// separate session cookies per event, and no cross-event access.
const shared = "SharedNotworkTest27!";
process.env.NOTWORK_ADMIN_USERNAME = "notwork";
process.env.NOTWORK_ADMIN_PASSWORD_HASH = createHash("sha256").update(shared).digest("hex");
const own = "OwnOrganizerTest27!";
const ownHash = createHash("sha256").update(own).digest("hex");
process.env.ORGANIZER_PASSWORD_HASHES = `19-aralik-2026=${ownHash}, 19-aralik-ankara-2026=${ownHash}`;
process.env.LAUNCH_ADMIN_SECRET = "test-only-signing-key-abcdefghijklmnopqrstuvwxyz";
process.env.NTW_AI_ENABLED = "false";
const s = await functionSandbox({ adminPassword: "MainAdminTest27!" });
const login = (await s.load("launch-admin")).default;
const net = (await s.load("event-network-admin")).default;
const call = (fn, event, input, cookie = "") => fn(new Request(`https://notwork.test/api/launch-admin?event=${event}`, {
  method: "POST", headers: { "content-type": "application/json", cookie, origin: "https://notwork.test" },
  body: JSON.stringify({ event, ...input }) }), { ip: "127.0.0.1" });
export async function check(password) {
  for (const [event, username, cookieName] of [["19-aralik-2026", "notwork-izmir-19", "launch_admin_session_19-aralik-2026"],
    ["19-aralik-ankara-2026", "notwork-ankara-19", "launch_admin_session_19-aralik-ankara-2026"]]) {
    assert.equal((await call(login, event, { action: "login", username, password: "yanlis-sifre" })).status, 401);
    const viaShared = await call(login, event, { action: "login", username: "notwork", password: shared });
    assert.equal(viaShared.status, 200, "shared account still works");
    assert.ok(viaShared.headers.get("set-cookie").startsWith(cookieName + "="), viaShared.headers.get("set-cookie"));
    if (password) {
      const own = await call(login, event, { action: "login", username, password });
      assert.equal(own.status, 200, `${username} logs in`);
      const cookie = own.headers.get("set-cookie").split(";")[0];
      assert.equal((await call(net, event, { action: "matchOverview" }, cookie)).status, 200, "own panel data");
      const other = event === "19-aralik-2026" ? "19-aralik-ankara-2026" : "19-aralik-2026";
      assert.equal((await call(net, other, { action: "matchOverview" }, cookie.replace(cookieName, `launch_admin_session_${other}`))).status, 401, "no cross-event access");
      assert.equal((await call(login, other, { action: "login", username, password })).status, 401, "account bound to its event");
    }
  }
}
await check(own);
// Without configuration nobody gets in: there are no built-in passwords.
delete process.env.ORGANIZER_PASSWORD_HASHES;
delete process.env.NOTWORK_ADMIN_PASSWORD_HASH;
for (const username of ["notwork-izmir-19", "notwork"])
  assert.equal((await call(login, "19-aralik-2026", { action: "login", username, password: own })).status, 401);
console.log("PASS 19 Aralık admin accounts: own + shared login, per-event cookies, no cross-event access");
