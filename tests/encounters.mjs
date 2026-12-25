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
  const contexts = second.names.map((n) => n + " için konu");
  await call(null, "settings", {
    revision: 3,
    names: second.names,
    questions: second.questions,
    contexts,
  });
  const plan = (await call(users[0], "read")).nextTable;
  assert.equal(plan.topic, contexts[plan.number - 1]);
  assert.equal(plan.members, undefined);
  await call(null, "start", { revision: 4 });
  const actual = (await call(users[0], "read")).table;
  assert.equal(actual.number, plan.number);
  assert.equal(actual.topic, plan.topic);
  await call(null, "collect", { revision: 5 });
  const w = await call(null, "start", { revision: 6, workshop: true });
  assert.equal(w.tables.length, 15);
  assert.equal(new Set(w.tables.map((t) => t.task)).size, 6);
  const readAll = () => Promise.all(users.map((u) => call(u, "read")));
  const all = await readAll();
  for (const t of w.tables) {
    const group = all.filter((a) => a.table.number === t.number);
    assert.equal(group.length, 4);
    assert.equal(new Set(group.map((a) => a.table.role)).size, 4);
  }
  const u = users[0],
    round = w.round;
  await call(u, "arrive", { round });
  const changed = await call(u, "swap", { round, swaps: 0 });
  await call(u, "swap", { round, swaps: 0 }, 400);
  const outputs = [0, 4].includes(changed.table.task) ? ["a", "b", "c"] : ["a"];
  await call(u, "solve", { round, outputs, swaps: 0 }, 400);
  await call(u, "solve", { round, outputs, swaps: 1 });
  await call(u, "solve", { round, outputs, swaps: 1 }, 400);
  const end = await call(null, "start", { revision: 7 });
  assert.equal(end.creations.length, 1);
  assert.equal(end.workshopRound, 2);
  const final = await readAll();
  final.forEach((a, i) => {
    assert.equal(a.table.number, all[i].nextTable.number);
    assert.equal(a.nextTable, undefined);
  });
  await call(null, "start", { revision: 8 }, 400);
  console.log(
    "PASS Five workshop: 60 participants, 15 tables, 6 tasks, roles, swaps, stage, two rounds",
  );
  {
    await call(null, "collect", { revision: 8 });
    const more = Array.from({ length: 7 }, (_, i) => ({ id: "extra" + i, name: "Extra " + i }));
    for (const person of more)
      await call(person, "join", { need: "Bir proje", offer: "Test", interest: "Ürün" });
    await call(null, "points", {
      revision: 9,
      ideal: 5,
      points: ["A", "B", "C"].map((name) => ({ name, capacity: 25, active: true })),
    });
    const start = await call(null, "start", { revision: 10, workshop: true });
    assert.equal(start.tables.length, 13);
    for (const name of ["A", "B", "C"])
      assert.ok(start.tables.filter((t) => t.name === name).flatMap((t) => t.members).length <= 25);
    const actors = [...users, ...more];
    const rows = await Promise.all(actors.map((a) => call(a, "read")));
    const table = rows[0].table;
    const friend = actors[rows.findIndex((r, i) => i && r.table.number === table.number)];
    const outsider = actors[rows.findIndex((r) => r.table.number !== table.number)];
    const round = start.round;
    for (const a of [users[0], friend, outsider]) await call(a, "arrive", { round });
    const message = { kind: "Not", text: "Özel", round };
    await call(friend, "note", { ...message, round: round - 1 }, 400);
    await call(friend, "note", message);
    assert.equal((await call(users[0], "read")).notes[0].text, "Özel");
    assert.equal((await call(outsider, "read")).notes.length, 0);
    assert.equal((await call(null, "read")).notes.length, 0);
    for (const a of [friend, outsider]) {
      const t = (await call(a, "read")).table;
      await call(a, "solve", {
        round,
        swaps: 0,
        outputs: [0, 4].includes(t.task) ? ["A", "B", "C"] : ["D"],
      });
    }
    const poll = await call(null, "openVote", { revision: 11 });
    const vote = { voteRound: round, number: table.number };
    await call(friend, "vote", vote, 400);
    const voter =
      actors[rows.findIndex((r) => !poll.creations.some((c) => c.number === r.table.number))];
    await call(voter, "vote", vote);
    await call(voter, "vote", vote);
    const changed = await call(voter, "vote", {
      ...vote,
      number: poll.creations.find((c) => c.number !== table.number).number,
    });
    assert.equal(
      changed.creations.reduce((n, c) => n + c.votes, 0),
      1,
    );
    await call(null, "closeVote", { revision: 12 });
    await call(outsider, "vote", vote, 400);
    console.log("PASS 67 participants, group notes, points, poll");
  }
  {
    let rev = 0;
    const act = async (op, params = {}) => call2(null, op, { revision: rev++, ...params });
    async function call2(a, op, params = {}, status = 200) {
      const res = await encounters(store, "cafe-test", { op, ...params }, a);
      const raw = await res.text();
      assert.equal(res.status, status, raw.slice(0, 120));
      if (res.ok) return JSON.parse(raw);
    }
    await act("collect");
    for (const u of users)
      await call2(u, "join", { offer: "tasarım", interest: "su", need: "iletişim" });
    const r1 = await act("guided", { cafe: true, challenge: "Kafe?" });
    assert.equal(r1.tables.length, 20);
    const trio = r1.tables[0].members.map((m) => users.find((u) => u.name === m.name));
    const responses = await Promise.all(trio.map((u) => call2(u, "read")));
    assert.equal(new Set(responses.flatMap((r) => r.table.prompts)).size, 12);
    await act("guided");
    const r3 = await act("guided");
    const team = r3.tables[0].members.map((m) => users.find((u) => u.name === m.name));
    const outsider = users.find((u) => !team.includes(u));
    const send = (u, op, args = {}, status = 200) => call2(u, op, { round: 3, ...args }, status);
    for (const u of team.slice(0, 3)) {
      await send(u, "arrive");
      await send(u, "project", { index: 0, text: "erken" }, 400);
    }
    // Another team is at its table but has not submitted: voting must wait for the 15-minute rule.
    await send(outsider, "arrive");
    await send(team[1], "claim", { version: 0 });
    await send(team[0], "claim", { version: 0 }, 400);
    await send(team[0], "claim", { version: 1 });
    for (let index = 0; index < 4; index++) {
      await send(team[0], "project", { index, text: "fikir " + index });
      await send(team[1], "project", { index: index + 1, text: "diğer" }, 400);
    }
    assert.equal((await call2(null, "read")).creations.length, 0);
    await send(team[1], "publish", {}, 400);
    const image = "data:image/jpeg;base64,/9j/AA==";
    const photo = { seatNumber: 1, image, slot: "logo" };
    await send(team[1], "picture", photo, 400);
    const saved = await send(team[0], "picture", photo);
    const pictureId = saved.table.pictures.logo;
    await send(outsider, "getPicture", { pictureId }, 400);
    assert.equal((await send(team[1], "getPicture", { pictureId })).image, image);
    await send(team[1], "duty", { text: "Barista" });
    assert.equal((await call2(null, "read")).tables[0].duties[1], "Barista");
    await send(team[0], "publish", { pitch: "Kıyıda bir kahve" });
    assert.equal((await call2(null, "read")).tables[0].pitch, "Kıyıda bir kahve");
    await act("comment", { round: 3, number: 1, text: "admin-only" });
    assert(!JSON.stringify(await send(outsider, "read")).includes("admin-only"));
    const now = Date.now;
    let poll;
    try {
      Date.now = () => r3.started + 1199999;
      assert.equal((await send(outsider, "read")).poll, "");
      Date.now = () => r3.started + 1200000;
      assert.equal((await send(outsider, "read")).poll, "", "no time limit");
      await act("openVote");
      poll = await send(outsider, "read");
      assert.equal(poll.poll, "open");
      assert.equal(poll.creations.length, 1);
      assert(!JSON.stringify(poll).includes("scoreRows"));
      await send(outsider, "vote", { voteRound: 3, number: 1, scores: [3, 3, 3] });
    } finally {
      Date.now = now;
    }

    assert.equal((await send(outsider, "getPicture", { pictureId })).image, image);
    assert(!JSON.stringify(poll).includes("ÖZEL"));
    const vote = { voteRound: 3, number: 1, scores: [4, 5, 3] };
    await send(team[0], "vote", vote, 400);
    assert.equal((await send(outsider, "vote", vote)).creations[0].average, undefined);
    await send(outsider, "vote", { ...vote, scores: [5, 5, 4] });
    const otherVoters = users.filter((u) => u !== outsider && !team.includes(u));
    await Promise.all(otherVoters.map((u) => send(u, "vote", { ...vote, scores: [5, 5, 4] })));
    const result = await act("closeVote");
    assert.equal(result.creations[0].pitch, "Kıyıda bir kahve");
    assert.equal(result.tables[0].voteCount, 1 + otherVoters.length);
    assert.equal(result.creations[0].average, 14);
    assert.equal(result.creations[0].votes, 1 + otherVoters.length);

    console.log("PASS cafe roles, image permissions, stage, vote and distinct Match prompts");
  }
  {
    let rev = 0;
    const act = async (op, params = {}) => call2(null, op, { revision: rev++, ...params });
    async function call2(a, op, params = {}, status = 200) {
      const res = await encounters(store, "guided-test", { op, ...params }, a);
      const raw = await res.text();
      assert.equal(res.status, status, raw.slice(0, 120));
      if (res.ok) return JSON.parse(raw);
    }
    await act("collect");
    for (const u of users)
      await call2(u, "join", { offer: "tasarım", interest: "su", need: "iletişim" });
    const r1 = await act("guided", { challenge: "Mahallede nasıl tanışabiliriz?" });
    assert.equal(r1.tables.length, 20);
    // Writing a card counts as arriving: "Grubumu buldum" is optional.
    await call2(users[0], "card", { round: 1, index: 0, text: "KİŞİSEL" });
    assert.ok((await call2(users[0], "read")).table.here, "auto-arrived");
    const original = (await call2(users[0], "read")).table;
    const first = original.members.map((m) => users.find((u) => u.name === m.name));
    await call2(users[0], "note", { round: 1, kind: "Not", text: "old-room" });
    for (const u of first)
      assert(!(await call2(u, "rematch", { round: 1, seatNumber: original.number })).table);
    const other = users.find((u) => !first.includes(u));
    const changed = await call2(other, "rematch", {
      round: 1,
      seatNumber: (await call2(other, "read")).table.number,
    });
    assert.equal(changed.table.members.length, 3);
    assert.equal(changed.notes.length, 0);
    await call2(
      first[0],
      "note",
      { round: 1, seatNumber: original.number, kind: "Not", text: "stale" },
      400,
    );
    assert.equal(changed.waitingCount, 1);
    const late = async (i) =>
      call2({ id: "late" + i, name: "Yeni " + i }, "join", {
        round: 1,
        need: "su",
        offer: "tasarım",
        interest: "ürün",
      });
    assert.equal((await late(1)).waitingCount, 2);
    const ready = await late(2);
    assert.equal(ready.waitingCount, 0);
    assert.equal(ready.table.members.length, 3);
    assert.equal(
      (await call2({ id: "late1", name: "Yeni 1" }, "read")).table.number,
      ready.table.number,
    );
    await act("guided");
    const r3 = await act("guided");
    assert.equal(r3.tables.length, 16);
    await call2(null, "guided", { revision: rev }, 400);
    const team = r3.tables[0].members.map((m) => users.find((u) => u.name === m.name));
    const outsider = users.find((u) => !team.includes(u));
    const send = (u, op, args = {}, status = 200) => call2(u, op, { round: 3, ...args }, status);
    await send(team[0], "note", { kind: "Not", text: "buluşma" });
    assert.equal((await send(outsider, "read")).notes.length, 0);
    for (const u of team.slice(0, 3)) {
      await send(u, "arrive");
      await send(u, "project", { index: 0, text: "erken" }, 400);
      for (let index = 0; index < 4; index++)
        await send(u, "card", { index, text: index === 3 ? "paylaş" : "ÖZEL", share: index === 3 });
    }
    await send(team[1], "claim", { version: 0 });
    await send(team[0], "claim", { version: 0 }, 400);
    await send(team[0], "claim", { version: 1 });
    for (let index = 0; index < 7; index++) {
      await send(team[0], "project", { index, text: "fikir " + index });
      await send(team[1], "project", { index: index + 1, text: "diğer" }, 400);
    }
    assert.equal((await call2(null, "read")).creations.length, 0);
    await send(team[1], "publish", {}, 400);
    await send(team[0], "publish");
    await act("comment", { round: 3, number: 1, text: "admin-only" });
    assert(!JSON.stringify(await send(outsider, "read")).includes("admin-only"));
    const poll = await act("openVote");
    assert.equal(poll.creations[0].shared.length, 3);
    assert(!JSON.stringify(poll).includes("ÖZEL"));
    const vote = { voteRound: 3, number: 1, scores: [4, 5, 3] };
    await send(team[0], "vote", vote, 400);
    assert.equal((await send(outsider, "vote", vote)).creations[0].average, undefined);
    await send(outsider, "vote", { ...vote, scores: [5, 5, 4] });
    const result = await act("closeVote");
    assert.equal(result.tables[0].voteCount, 1);
    assert.equal(result.creations[0].average, 14);
    assert.equal(result.creations[0].votes, 1);

    console.log("PASS guided: 60 people, three rounds, private notes, approval, author, votes");
  }
  const event = "19-aralik-2026";
  const signedIn = await sandbox.adminHeaders(password);
  async function api(fn, body, headers = {}) {
    const handler = (await sandbox.load(fn)).default;
    return handler(
      new Request("http://127.0.0.1/api/test", {
        method: "POST",
        headers: { origin: "http://127.0.0.1", "content-type": "application/json", ...headers },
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
  assert.equal((await api("event-network-admin", { action: "encounters" }, signedIn)).status, 200);
  assert.equal((await api("five-admin", { action: "tableNames" }, signedIn)).status, 200);
  console.log(
    "PASS: handlers, moderation, 60 concurrent participants, 12 tables, check-in, ratings, rotation, stale requests",
  );
} finally {
  await sandbox.cleanup();
}
