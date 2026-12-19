import assert from "node:assert/strict";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// Automatic Five: everyone joins without answers, teams form at 40 people, late arrivals form new
// teams, voting opens when every team at a table has submitted, and scores reach the admin data.
const sandbox = await functionSandbox({ adminPassword: "test-only" });
const { encounters } = await sandbox.load("_encounters");
const store = sandbox.blobs.getStore({ name: "five-auto" });
const users = Array.from({ length: 52 }, (_, i) => ({ id: "u" + i, name: "Kişi " + i, jobTitle: "Tasarımcı", intro: "Merhaba " + i }));
let rev = 0;
async function call(actor, op, params = {}, status = 200) {
  const res = await encounters(store, "auto", { op, ...params }, actor);
  const raw = await res.text();
  assert.equal(res.status, status, `${op}: ${raw.slice(0, 160)}`);
  if (res.ok) return JSON.parse(raw);
}
const admin = (op, params = {}) => call(null, op, { revision: rev++, ...params });
const read = u => call(u, "read");

// Admin arms automatic start once.
let a = await admin("auto", { threshold: 40, theme: "Kendi kafeni tasarla", challenge: "İnsanlar neden gelir?" });
assert.equal(a.mode, "collect");
assert.deepEqual(a.auto, { threshold: 40 });

// 39 people join with no answers (automatic join): still collecting.
for (const u of users.slice(0, 39)) await call(u, "join", {});
let r = await read(users[0]);
assert.equal(r.mode, "collect");
assert.ok(r.me, "joined from registration data");
// The 40th person starts Five: project teams for everyone.
await call(users[39], "join", {});
a = await call(null, "read");
assert.equal(a.mode, "active");
assert.equal(a.guided, 3);
assert.equal(a.auto, null);
const firstTeams = a.tables.length;
assert.equal(a.tables.reduce((n, t) => n + t.members.length, 0), 40);
assert.ok(a.tables.every(t => t.cafe && t.members.length >= 3 && t.members.length <= 5), JSON.stringify(a.tables.map(t => t.members.length)));
r = await read(users[0]);
assert.ok(r.table, "member sees own team");

// Late arrivals: 2 people wait, the 3rd forms a new team; of 4 more, 3 form a team and 1 waits.
const late = users.slice(40);
await call(late[0], "join", { round: 1 });
await call(late[1], "join", { round: 1 });
r = await read(late[0]);
assert.equal(r.table, undefined);
assert.equal(r.waitingCount, 2);
await call(late[2], "join", { round: 1 });
r = await read(late[0]);
assert.ok(r.table, "late team formed");
assert.equal(r.table.members.length, 3);
for (const u of late.slice(3, 7)) await call(u, "join", { round: 1 });
a = await call(null, "read");
assert.equal(a.tables.length, firstTeams + 2);
assert.equal(a.tables.reduce((n, t) => n + t.members.length, 0), 46);
assert.equal((await read(late[6])).waitingCount, 1);
await call(users[0], "join", { round: 1 }, 400); // already in a team: no duplicate

// Every team: arrive, writer claims, writes the 4 project fields, uploads a picture, submits.
const memberOf = t => t.members.map(m => users.find(u => u.name === m.name));
const image = "data:image/jpeg;base64,/9j/AA==";
const teams = a.tables.map(memberOf);
for (const [i, team] of teams.entries()) {
  const send = (u, op, args = {}, status = 200) => call(u, op, { round: 1, seatNumber: a.tables[i].number, ...args }, status);
  for (const u of team) await send(u, "arrive");
  await send(team[0], "claim", { version: 0 });
  for (let index = 0; index < 4; index++) await send(team[0], "project", { index, text: `Takım ${i + 1} alan ${index}` });
  await send(team[0], "picture", { image, slot: "logo" });
  if (i < teams.length - 1) {
    await send(team[0], "publish", { pitch: "Sunum " + (i + 1) });
    assert.equal((await read(team[0])).poll, "", "voting waits for every team");
  }
}
const lastTeam = teams.at(-1);
const final = await call(lastTeam[0], "publish", { round: 1, seatNumber: a.tables.at(-1).number, pitch: "Son sunum" });
assert.equal(final.poll, "open", "voting opens when all teams submitted");
assert.equal(final.creations.length, teams.length, "all projects listed for voting");
await call(users[50], "join", { round: 1 }, 400); // no new teams once voting started

// Everyone votes every other team's project (swipe through all), never their own.
for (const [i, team] of teams.entries())
  for (const voter of team) {
    for (const [j] of teams.entries()) {
      const vote = { voteRound: 1, number: a.tables[j].number, scores: [5, 4, 3] };
      await call(voter, "vote", vote, i === j ? 400 : 200);
    }
  }
const closed = await admin("closeVote");
assert.equal(closed.creations.length, teams.length);
for (const [j, t] of a.tables.entries()) {
  const others = 46 - t.members.length;
  assert.equal(closed.tables[j].voteCount, others, "every vote stored");
  assert.equal(closed.creations.find(c => c.number === t.number).average, 12);
  assert.equal(Object.keys(closed.tables[j].pictures).length, 1, "picture in admin data");
}
console.log(`PASS Five auto teams: 40 people start ${firstTeams} teams, late arrivals form 2 more, voting opens when all ${teams.length} submit, ${46 * (teams.length - 1)} scores in admin data`);
