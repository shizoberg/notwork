import assert from "node:assert/strict";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// Event-time Five: people join before anything starts, the organizer creates the tables in one step
// (admin button or secret launch link), teams get meeting points, ask each teammate a get-to-know
// question first, then build the cafe; 20 minutes.
process.env.NTW_AI_ENABLED = "false";
const sandbox = await functionSandbox({ adminPassword: "x" });
const { encounters } = await sandbox.load("_encounters");
const store = sandbox.blobs.getStore({ name: "launch" });
const users = Array.from({ length: 13 }, (_, i) => ({ id: "u" + i, name: "Kişi " + i, intro: "Merhaba" }));
let rev = 0;
const call = async (u, op, p = {}, status = 200) => { const r = await encounters(store, "L", { op, ...p }, u); const t = await r.text(); assert.equal(r.status, status, `${op}: ${t.slice(0, 160)}`); return r.ok ? JSON.parse(t) : t; };
const admin = (op, p = {}) => call(null, op, { revision: rev++, ...p });

assert.equal((await call(null, "read")).mode, "manual");
await admin("points", { ideal: 4, points: [{ name: "Bar önü", info: "Girişin sağı", capacity: 0, active: true }, { name: "Sahne yanı", info: "Sol köşe", capacity: 0, active: true }, { name: "Teras", info: "Dış kapı", capacity: 0, active: true }] });
for (const u of users) await call(u, "join", {});
let d = await call(users[0], "read");
assert.equal(d.mode, "manual"); assert.ok(d.me, "joined before tables exist"); assert.equal(d.count, 13); assert.equal(d.table, undefined);
await call(null, "launch", { revision: rev - 1 }, 400); // stale revision is refused
d = await call(null, "read"); rev = d.revision;
const launched = await admin("launch", { theme: "Kendi kafeni tasarla", challenge: "Neden gelirler?" });
assert.equal(launched.mode, "active"); assert.equal(launched.guided, 3);
assert.equal(launched.tables.reduce((n, t) => n + t.members.length, 0), 13, "everyone placed");
assert.ok(launched.tables.every(t => ["Bar önü", "Sahne yanı", "Teras"].includes(t.name)), "meeting points shown");
await admin("launch", {}, 400).catch(() => {});

// A teammate first sees one question per teammate, then the cafe project.
const me = await call(users[0], "read");
const seat = me.table;
assert.ok(seat.point || seat.name);
assert.equal(seat.prompts.length >= 2 * (seat.members.length - 1), true, "get-to-know prompts generated");
const send = (u, op, p = {}, status) => call(u, op, { round: me.round, seatNumber: seat.number, ...p }, status);
await send(users[0], "arrive");
for (let i = 0; i < seat.members.length - 1; i++) await send(users[0], "card", { index: i, text: "Cevap " + i });
await send(users[0], "card", { index: seat.members.length - 1, text: "fazla" }, 400);
assert.equal((await call(users[0], "read")).table.cards.length, seat.members.length - 1);

// 20 minutes: no automatic voting before, opens after (with a submitted cafe).
const realNow = Date.now; const start = me.started;
try {
  await send(users[0], "claim", { version: 0 });
  for (let index = 0; index < 4; index++) await send(users[0], "project", { index, text: "alan " + index });
  await send(users[0], "publish", { pitch: "p" });
  Date.now = () => start + 19 * 60000; assert.equal((await call(users[1], "read")).poll, "");
  Date.now = () => start + 20 * 60000 + 1000; assert.equal((await call(users[1], "read")).poll, "open");
} finally { Date.now = realNow; }
console.log(`PASS Five launch: 13 people joined before start, ${launched.tables.length} teams at meeting points, intro questions then cafe, 20 minutes`);
