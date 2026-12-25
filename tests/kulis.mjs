// Run after npm run build. notwork kulis: anonymous writing, approval and stage. In memory only.
import assert from "node:assert/strict";
import test from "node:test";
import handler from "../.output/server/_ssr/ssr.mjs";
import { functionSandbox } from "./helpers/function-sandbox.mjs";

const password = "local-test-only";
const sandbox = await functionSandbox({ adminPassword: password });
test.after(() => sandbox.cleanup());
const { default: kulis } = await sandbox.load("kulis");
const live = await sandbox.adminHeaders(password, "https://notwork.me");
const call = async (body, host = "https://notwork.me", headers = {}) => {
  const response = await kulis(
    new Request(`${host}/api/kulis`, {
      method: "POST",
      headers: { "user-agent": "phone", "x-nf-client-connection-ip": "1.2.3.4", ...headers },
      body: JSON.stringify(body),
    }),
  );
  const text = await response.text();
  return { status: response.status, data: response.ok ? JSON.parse(text) : text };
};
const admin = (body) => call(body, undefined, live);
const story = "Toplantılarda sözüm sürekli kesiliyordu.";

test("writing opens only when the team opens it", async () => {
  assert.equal((await call({ action: "submit", text: story })).status, 403);
  assert.equal((await call({ action: "open", open: true })).status, 401);
  assert.equal((await call({ action: "list", password })).status, 401);
  assert.equal((await admin({ action: "open", open: true })).status, 200);
});

test("a story keeps nothing about its writer and waits for approval", async () => {
  const { data } = await call({ action: "submit", text: story, name: "Ada", email: "a@b.co" });
  const { stories } = (await admin({ action: "list" })).data;
  assert.deepEqual(Object.keys(stories[0]).sort(), ["createdAt", "id", "status", "text"]);
  assert.equal(stories[0].status, "new");
  assert.equal((await admin({ action: "show", id: data.id })).status, 400);
  assert.deepEqual((await call({ action: "stage" })).data, { open: true, text: null });

  await admin({ action: "update", id: data.id, status: "approved", text: "Düzeltilmiş yazı." });
  await admin({ action: "show", id: data.id });
  assert.deepEqual((await call({ action: "stage" })).data, {
    open: true,
    text: "Düzeltilmiş yazı.",
  });

  await admin({ action: "update", id: data.id, status: "rejected" });
  assert.equal((await call({ action: "stage" })).data.text, null);
  await admin({ action: "update", id: data.id, status: "approved" });
  await call({ action: "withdraw", id: data.id });
  assert.equal((await call({ action: "stage" })).data.text, null);
  assert.equal((await admin({ action: "update", id: data.id, status: "approved" })).status, 404);
});

test("short, long and contact details are refused", async () => {
  for (const text of ["kısa", "x".repeat(601), `${story} ada@ornek.com`, `${story} 0532 111 22 33`])
    assert.equal((await call({ action: "submit", text })).status, 400);
  assert.equal(
    (await call({ action: "submit", text: `${story} 2024 ile 2026 arası 14 ay.` })).status,
    200,
  );
});

test("previews never touch the real stories", async () => {
  const preview = "https://deploy-preview-1--notworkweb.netlify.app";
  assert.equal((await call({ action: "submit", text: story }, preview)).status, 403);
  await call({ action: "open", open: true }, preview, await sandbox.adminHeaders(password, preview));
  await call({ action: "submit", text: story }, preview);
  assert.equal((await admin({ action: "list" })).data.stories.length, 1);
});

test("old stories go after 30 days, the team can clear all", async () => {
  const store = sandbox.blobs.getStore({ name: "kulis-stories" });
  await store.setJSON("stories/old.json", {
    id: "old",
    text: story,
    status: "approved",
    createdAt: new Date(Date.now() - 31 * 86_400_000).toISOString(),
  });
  const { default: purge } = await sandbox.load("kulis-purge-scheduled");
  await purge();
  assert.equal((await admin({ action: "list" })).data.stories.length, 1);
  assert.equal((await admin({ action: "clear" })).status, 400);
  assert.equal((await admin({ action: "clear", confirm: "SİL" })).data.deleted, 1);
  assert.equal((await call({ action: "stage" })).data.open, false);
});

test("pages render, private ones stay out of search", async () => {
  for (const path of ["/kulis", "/kulis-sahne", "/kulis-panel"]) {
    const response = await handler.fetch(
      new Request(`https://notwork.me${path}`, { headers: { accept: "text/html" } }),
      {},
      {},
    );
    assert.equal(response.status, 200);
    assert.ok((await response.text()).includes("noindex"));
  }
  for (const [path, words] of [
    ["/kvkk", ["notwork kulis yazıları", "Telegram", "24 Aralık 2026"]],
    ["/acik-riza", ["Kulis yazısının", "24 Aralık 2026"]],
    ["/cerez-politikasi", ["_fbp", "24 Aralık 2026"]],
  ]) {
    const html = await (
      await handler.fetch(
        new Request(`https://notwork.me${path}`, { headers: { accept: "text/html" } }),
        {},
        {},
      )
    ).text();
    for (const word of words) assert.ok(html.includes(word), `${path} ${word}`);
  }
});
