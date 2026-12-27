import assert from "node:assert/strict";
import test from "node:test";
import { functionSandbox } from "./helpers/function-sandbox.mjs";

// What the panel's buttons do on the server: clearing fields, approving, announcements, moderation.
const password = "RightAdminTest27!";
const site = "https://notwork.me";
const sandbox = await functionSandbox({ adminPassword: password });
test.after(() => sandbox.cleanup());

const post = async (name, body, cookie = "") =>
  (await sandbox.load(name)).default(
    new Request(`${site}/api/x`, {
      method: "POST",
      headers: { origin: site, cookie },
      body: JSON.stringify(body),
    }),
    {},
  );
const cookie = (await post("admin-session", { action: "login", password })).headers
  .get("set-cookie")
  .split(";")[0];
const ok = async (name, body) => {
  const response = await post(name, body, cookie);
  assert.ok(response.ok, `${name} ${response.status} ${await response.clone().text()}`);
  return response.json();
};
const refused = async (name, body, status) => {
  const response = await post(name, body, cookie);
  assert.equal(response.status, status);
  return response.text();
};

test("an emptied optional member field stays empty, a missing one is kept", async () => {
  const member = {
    username: "ayse",
    name: "Ayşe Örnek",
    title: "Tasarımcı",
    email: "AYSE@Example.org ",
    instagram: "@ayse",
    linkedin: "https://linkedin.com/in/ayse",
    motivation: "Merak",
  };
  await ok("networking-admin", { action: "create", member });
  const { members } = await ok("networking-admin", {
    action: "update",
    username: "ayse",
    member: { ...member, instagram: "", linkedin: undefined, name: "" },
  });
  const saved = members.find((row) => row.username === "ayse");
  assert.equal(saved.email, "ayse@example.org");
  assert.equal(saved.instagram, "");
  assert.equal(saved.linkedin, member.linkedin);
  assert.equal(saved.name, member.name, "a required field cannot be emptied");
  await refused("networking-admin", { action: "create", member: { ...member, username: "a/b" } }, 400);
});

test("approving a change does not bring a deleted member back", async () => {
  const store = sandbox.blobs.getStore({ name: "networking-members" });
  const proposed = { username: "silinen", id: "1", name: "Silinen" };
  await store.setJSON("change-requests/pending/r1.json", {
    id: "r1",
    username: "silinen",
    requestedAt: new Date().toISOString(),
    status: "pending",
    current: proposed,
    proposed,
  });
  await refused("networking-admin", { action: "approve", requestId: "r1" }, 409);
  const { members, requests } = await ok("networking-admin", { action: "reject", requestId: "r1" });
  assert.ok(!members.some((row) => row.username === "silinen"));
  assert.equal(requests.length, 0);
});

test("event place and end time can be cleared", async () => {
  const { selectedEvent } = await ok("event-registry-admin", {
    action: "create",
    event: {
      title: "Panel denemesi",
      startsAt: "2027-02-01T16:30:00.000Z",
      endsAt: "2027-02-01T19:30:00.000Z",
      location: { name: "Mekân", address: "Sokak 1", city: "İzmir", mapUrl: "https://example.org" },
    },
  });
  const cleared = await ok("event-registry-admin", {
    action: "update",
    eventId: selectedEvent.id,
    expectedRevision: selectedEvent.revision,
    event: { endsAt: "", location: { address: "", mapUrl: "" } },
  });
  assert.equal(cleared.selectedEvent.endsAt, "");
  assert.deepEqual(cleared.selectedEvent.location, {
    name: "Mekân",
    address: "",
    city: "İzmir",
    mapUrl: "",
  });
});

test("starting the flow uses the durations on the admin's screen", async () => {
  const event = "19-aralik-2026";
  const { steps } = await ok("event-flow-admin", { event, action: "get" });
  assert.ok(steps.length);
  const flow = await ok("event-flow-admin", {
    event,
    action: "start",
    steps: steps.map((step) => ({ ...step, durationMinutes: 7 })),
  });
  assert.equal(flow.steps[0].durationMinutes, 7);
  const minutes = (Date.parse(flow.endsAt) - Date.parse(flow.startedAt)) / 60_000;
  assert.equal(minutes, 7);
});

test("the panel gets every wordcloud answer, not the last 80", async () => {
  const event = "21-agustos-2026";
  const body = { event, mode: "demo" };
  const seeded = await ok("event-wordcloud-admin", { ...body, action: "seedLoadTest" });
  assert.ok(seeded.answerPage.total > 80, String(seeded.answerPage.total));
  assert.equal(seeded.answers.length, seeded.answerPage.total);
});

test("network errors written for the reader reach the reader", async () => {
  const message = await refused(
    "event-network-admin",
    { event: "19-aralik-2026", action: "recoverParticipant", participantId: "yok" },
    400,
  );
  assert.equal(message, "Kayıt bulunamadı");
});

test("a rejected kulis story does not return to the stage by itself", async () => {
  await ok("kulis", { action: "open", open: true });
  const { id } = await (
    await post("kulis", { action: "submit", text: "Bir gün her şey ters gitti ve öğrendim." })
  ).json();
  await ok("kulis", { action: "update", id, status: "approved" });
  await ok("kulis", { action: "show", id });
  await ok("kulis", { action: "update", id, status: "rejected" });
  await ok("kulis", { action: "update", id, status: "approved" });
  const stage = await (await post("kulis", { action: "stage" })).json();
  assert.equal(stage.text, null);
});

test("a new announcement starts empty and an old tab cannot overwrite it", async () => {
  const old = await ok("announcements-admin", { action: "load" });
  assert.equal(old.draft.id, "chill-chat-2026-09-17");
  const fresh = await ok("announcements-admin", { action: "new" });
  assert.notEqual(fresh.draft.id, old.draft.id);
  assert.equal(fresh.campaignLocked, false);
  await refused("announcements-admin", { action: "save", draft: old.draft }, 400);
  const draft = { ...fresh.draft, body: "17 Ocak’ta buluşuyoruz." };
  assert.equal((await ok("announcements-admin", { action: "save", draft })).draft.body, draft.body);
  assert.equal((await ok("announcements-admin", { action: "load" })).draft.id, fresh.draft.id);
  assert.match(
    await refused("announcements-admin", { action: "save", draft: { ...draft, ctaUrl: "notwork" } }, 400),
    /bağlantısı/,
  );
});

test("January tickets are counted per event", async () => {
  const { summarizeEvents } = await sandbox.load("_analytics-store");
  const base = {
    timestamp: "2026-12-27T12:00:00Z",
    type: "ticket_click",
    sessionId: "s",
    label: "",
    path: "/",
    target: "",
    value: 0,
    referrer: "",
    source: "",
    campaign: "",
    device: "mobile",
  };
  const { ticketClicksByEvent } = summarizeEvents("2026-12-27", [
    { ...base, id: "1", path: "/17-ocak" },
    {
      ...base,
      id: "2",
      target: "https://www.biletimgo.com/etkinlik/notwork-sahne-ankara-20-ocak-35894",
    },
    { ...base, id: "3", target: "https://notwork.me/23-ocak" },
    { ...base, id: "4", path: "/19-aralik" },
  ]);
  assert.equal(ticketClicksByEvent.january17, 1);
  assert.equal(ticketClicksByEvent.january20, 1);
  assert.equal(ticketClicksByEvent.january23, 1);
  assert.equal(ticketClicksByEvent.december19, 1);
});
