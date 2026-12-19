import assert from "node:assert/strict";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// Public Five results screen: submitted projects only, scores hidden while voting is open,
// pictures only for submitted projects, İzmir only.
process.env.NTW_AI_ENABLED = "false";
const sandbox = await functionSandbox({ adminPassword: "x" });
const network = (await sandbox.load("event-network")).default;
const stage = (await sandbox.load("five-stage")).default;
const { encounters } = await sandbox.load("_encounters");
const ctx = await sandbox.load("_event-product-context");
const netStore = await sandbox.load("_event-network-store");
const event = "19-aralik-2026";
const post = async body => { const r = await network(new Request("http://127.0.0.1/api/x", { method: "POST", headers: { "content-type": "application/json", origin: "http://127.0.0.1" }, body: JSON.stringify({ event, ...body }) }), {}); const t = await r.text(); assert.ok(r.ok, t); return JSON.parse(t); };
const admin = async (op, params = {}) => ctx.runWithEventRequestContext(event, "matchlab", async () => {
  const res = await encounters(netStore.getEventNetworkStore(), netStore.getEventNetworkDatasetInfo().keyPrefix, { op, ...params }, null);
  const t = await res.text(); assert.ok(res.ok, t); return JSON.parse(t); }, { allowHidden: true });
const view = async (q = "") => { const r = await stage(new Request(`http://127.0.0.1/api/event-products/five-stage?event=${event}${q}`), {}); return r; };
const wait = () => new Promise(r => setTimeout(r, 2600)); // shared stage cache window

let rev = (await admin("read")).revision;
await admin("auto", { revision: rev, threshold: 6, theme: "Kendi kafeni tasarla", challenge: "Neden gelirler?" });
const tokens = [];
for (let i = 0; i < 6; i++) tokens.push((await post({ action: "launchGuest", firstName: `Kişi ${i} Test`, email: `k${i}@example.org`, eventConsent: true, jobTitle: "T", offers: ["tasarım"] })).accessToken);
for (const t of tokens.slice(0, 5)) await post({ action: "encounters", accessToken: t, op: "join" });
let s = await (await view()).json();
assert.equal(s.guided, 0); assert.equal(s.people, 5); assert.deepEqual(s.auto, { threshold: 6 });
await post({ action: "encounters", accessToken: tokens[5], op: "join" });
const teamsOf = async () => (await admin("read")).tables;
const tables = await teamsOf();
assert.ok(tables.length >= 1);
const byToken = async t => (await post({ action: "encounters", accessToken: t, op: "read" })).table;
const seats = await Promise.all(tokens.map(byToken));
const image = "data:image/jpeg;base64,/9j/AA==";
let pictureOfFirst;
for (const number of [...new Set(seats.map(t => t.number))]) {
  const members = tokens.filter((_, i) => seats[i].number === number);
  const send = (t, op, p = {}) => post({ action: "encounters", accessToken: t, op, round: 1, seatNumber: number, ...p });
  for (const t of members) await send(t, "arrive");
  await send(members[0], "claim", { version: 0 });
  for (let index = 0; index < 4; index++) await send(members[0], "project", { index, text: `Takım ${number} alan ${index}` });
  const pic = await send(members[0], "picture", { image, slot: "logo" });
  pictureOfFirst ??= pic.table.pictures.logo;
  await wait();
  s = await (await view()).json();
  assert.equal(s.creations.some(c => c.number === number), false, "draft not shown");
  assert.equal((await view("&picture=" + pic.table.pictures.logo)).status, 404, "draft picture hidden");
  await send(members[0], "publish", { pitch: "Sunum" });
}
await wait();
s = await (await view()).json();
assert.equal(s.poll, "open");
assert.equal(s.submitted, s.teams);
assert.ok(s.creations.every(c => c.votes === null && c.average === null), "scores hidden while open");
const wrongKey = await (await view("&sonuc=yanlis-anahtar")).json();
assert.ok(wrongKey.creations.every(c => c.average === null) && !wrongKey.revealed, "wrong results key reveals nothing");
if (process.env.FIVE_RESULTS_KEY) {
  const revealed = await (await view("&sonuc=" + process.env.FIVE_RESULTS_KEY)).json();
  assert.equal(revealed.revealed, true);
}
assert.ok(!JSON.stringify(s).includes("@example.org") && !JSON.stringify(s).includes("accessToken"));
const picture = await view("&picture=" + pictureOfFirst);
assert.equal(picture.status, 200); assert.equal(picture.headers.get("content-type"), "image/jpeg");
// Votes from members of other teams, then close.
const numbers = [...new Set(seats.map(t => t.number))];
for (const [i, t] of tokens.entries()) for (const n of numbers) if (n !== seats[i].number)
  await post({ action: "encounters", accessToken: t, op: "vote", voteRound: 1, number: n, scores: [5, 4, 3] });
rev = (await admin("read")).revision;
await admin("closeVote", { revision: rev });
await wait();
s = await (await view()).json();
assert.equal(s.poll, "closed");
for (const c of s.creations) if (numbers.length > 1) { assert.equal(c.average, 12); assert.deepEqual(c.criteria, [5, 4, 3]); assert.ok(c.votes > 0); }
assert.equal((await stage(new Request("http://127.0.0.1/api/event-products/five-stage?event=19-aralik-ankara-2026"), {})).status, 404);
assert.equal((await view("&picture=../../x")).status, 400);
console.log(`PASS Five stage: ${s.teams} teams, drafts hidden, scores hidden until close, pictures for submitted only, İzmir only`);
