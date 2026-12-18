import assert from "node:assert/strict";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// Ankara 19 December: an existing live record with Wordcloud off is switched on once,
// participants see exactly the two Ankara questions and can answer from their phones.
const sandbox = await functionSandbox({ adminPassword: "local-test" });
const registry = await sandbox.load("_event-registry-store");
const wordcloud = (await sandbox.load("event-wordcloud")).default;
const store = registry.getEventRegistryStore();
const id = "evt_19_aralik_ankara_2026";
const now = new Date().toISOString();
// The record exactly as the first live deploy stored it: Wordcloud disabled.
const base = await registry.getEvent("19-aralik-ankara-2026");
const keys = (await store.list()).blobs.map(b => b.key);
const recordKey = keys.find(k => k.includes(id) && !k.includes("slug"));
assert.ok(recordKey, "Ankara record stored: " + keys.join(","));
await store.setJSON(recordKey, { ...base, products: { ...base.products, wordcloud: { ...base.products.wordcloud, enabled: false, visible: false, state: "disabled" } } });
await store.delete("migrations/19-aralik-ankara-wordcloud-on.json");
const migrated = await registry.getEvent("19-aralik-ankara-2026");
assert.equal(migrated.products.wordcloud.enabled, true, "Old live record is switched on");
assert.equal(migrated.products.five.enabled, false);
// Later admin choice wins: turning it off again stays off.
await store.setJSON(recordKey, { ...migrated, products: { ...migrated.products, wordcloud: { ...migrated.products.wordcloud, enabled: false } } });
assert.equal((await registry.getEvent("19-aralik-ankara-2026")).products.wordcloud.enabled, false);
await store.setJSON(recordKey, migrated);

const get = async () => { const r = await wordcloud(new Request("http://127.0.0.1/api/event-products/wordcloud?event=19-aralik-ankara-2026&action=results"), {}); assert.equal(r.status, 200, await r.clone().text()); return r.json(); };
const results = await get();
const active = results.questions.filter(q => q.isActive).sort((a, b) => a.order - b.order);
assert.deepEqual(active.map(q => q.title), ["Bu etkinlikten beklentilerin neler?", "Burada kimler var? Unvanını ve çalışma alanını yazar mısın?"]);
assert.equal(results.event.isOpen, true);
const post = async body => wordcloud(new Request("http://127.0.0.1/api/event-products/wordcloud", { method: "POST",
  headers: { "content-type": "application/json", origin: "http://127.0.0.1" }, body: JSON.stringify({ event: "19-aralik-ankara-2026", ...body }) }), {});
let r = await post({ action: "answer", questionId: active[0].id, answer: "yeni bağlantılar" });
assert.ok(r.ok, await r.text());
r = await post({ action: "answer", questionId: active[1].id, answer: "ürün tasarımcısı" });
assert.ok(r.ok, await r.text());
const after = await get();
assert.ok(after.results[active[0].id].some(w => w.text.includes("bağlantı")));
// İzmir questions untouched.
const izmir = await (await wordcloud(new Request("http://127.0.0.1/api/event-products/wordcloud?event=19-aralik-2026&action=results"), {})).json();
assert.ok(!izmir.questions.some(q => q.title.startsWith("Bu etkinlikten beklentilerin")));
console.log("PASS Ankara Wordcloud: live record switched on once, two questions, phone answers, İzmir untouched");
