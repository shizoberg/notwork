import assert from "node:assert/strict";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
const password = "test-only",
  sandbox = await functionSandbox({ adminPassword: password });
try {
  const { encounters } = await sandbox.load("_encounters"),
    store = sandbox.blobs.getStore({ name: "test" });
  const users = Array.from({ length: 60 }, (_, i) => ({
    id: String(i),
    name: "Test " + i,
    group: { id: "a", participantIds: ["0", "1", "2"] },
  }));
  async function call(actor, op, params = {}, status = 200) {
    const res = await encounters(store, "test", { op, ...params }, actor);
    const raw = await res.text();
    assert.equal(res.status, status, raw.slice(0, 120));
    if (res.ok) return JSON.parse(raw);
  }
  const d = await call(null, "collect", { revision: 0 });
  const input = { question: d.questions[0], groupId: "a", text: "İzmir", to: "1" };
  await call(users[0], "answer", { ...input, to: "8" }, 400);
  await call(users[0], "answer", input);
  assert.equal((await call(users[2], "read")).answers.length, 0);
  const answerId = (await call(users[1], "read")).answers[0].id;
  await call(users[2], "approve", { answerId }, 400);
  await call(users[1], "approve", { answerId });
  assert.equal((await call(users[2], "read")).answers[0].text, "İzmir");
  await Promise.all(
    users.map((u, i) =>
      call(u, "join", { need: "konu " + i, offer: "konu " + (i + 1), interest: "tasarım" }),
    ),
  );
  const first = await call(null, "start", { revision: 1 });
  assert.equal(first.tables.length, 12);
  assert.equal(new Set(first.tables.flatMap((t) => t.members.map((m) => m.name))).size, 60);
  await call(null, "start", { revision: 1 }, 400);
  await call(users[0], "arrive", { round: 1 });
  await call(users[0], "solve", { round: 1, solution: "Pilot deneme" });
  await call(users[0], "rate", { round: 1, rating: 5 });
  assert.equal((await call(users[0], "read")).table.rating, 5);
  const second = await call(null, "start", { revision: 2, anchor: true });
  for (const [i, t] of second.tables.entries())
    assert.ok(
      t.members.filter((m) => first.tables[i].members.some((p) => p.name === m.name)).length >= 2,
    );
  await call(users[0], "arrive", { round: 1 }, 400);
  const contexts=second.names.map(n=>n+" için konu");
  await call(null,"settings",{revision:3,names:second.names,questions:second.questions,contexts});
  const plan=(await call(users[0],"read")).nextTable;
  assert.equal(plan.topic,contexts[plan.number-1]);
  assert.equal(plan.members,undefined);
  await call(null,"start",{revision:4});
  const actual=(await call(users[0],"read")).table;
  assert.equal(actual.number,plan.number);
  assert.equal(actual.topic,plan.topic);
  const event = "19-aralik-2026";
  async function api(fn, body) {
    const handler = (await sandbox.load(fn)).default;
    return handler(
      new Request("http://127.0.0.1/api/test", {
        method: "POST",
        headers: { origin: "http://127.0.0.1", "content-type": "application/json" },
        body: JSON.stringify({ event, ...body }),
      }),
      {},
    );
  }
  const guest = await (
    await api("event-network", {
      action: "launchGuest",
      firstName: "Test User",
      eventConsent: true,
    })
  ).json();
  const body = { action: "encounters", accessToken: guest.accessToken };
  assert.equal((await api("event-network", body)).status, 200);
  assert.equal((await api("event-network", { ...body, op: "collect" })).status, 400);
  assert.equal((await api("event-network-admin", { action: "encounters", password })).status, 200);
  assert.equal((await api("five-admin", { action: "tableNames", password })).status, 200);
  console.log(
    "PASS: handlers, moderation, 60 concurrent participants, 12 tables, check-in, ratings, rotation, stale requests",
  );
} finally {
  await sandbox.cleanup();
}
