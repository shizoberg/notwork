import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// İzmir 19 December: an already-seeded live dataset with the generic seed questions is rewritten
// once to the event's questions; an admin-edited question is never overwritten.
const sandbox = await functionSandbox({ adminPassword: "local-test" });
const wordcloud = (await sandbox.load("event-wordcloud")).default;
const seed = JSON.parse(await readFile(new URL("../netlify/data/21-agustos-wordcloud-seed.json", import.meta.url)));
const results = async () => (await wordcloud(new Request("http://127.0.0.1/api/event-products/wordcloud?event=19-aralik-2026&action=results"), {})).json();
const active = d => d.questions.filter(q => q.isActive).sort((a, b) => a.order - b.order).map(q => q.title);
const expected = ["Bugün burada nasıl bağlantılar arıyorsun?", "Senin title'ın nedir?"];
assert.deepEqual(active(await results()), expected, "fresh dataset");

// Recreate the live state: seeded long ago with the generic questions, no migration marker yet.
const { getStore } = sandbox.blobs;
const store = getStore({ name: "event-wordcloud" });
const keys = (await store.list()).blobs.map(b => b.key);
const q = id => keys.find(k => k.endsWith(`/questions/${id}.json`));
for (const question of seed.questions) await store.setJSON(q(question.id), question);
await store.delete(keys.find(k => k.includes("question-defaults-19-aralik-2026")));
await new Promise(resolve => setTimeout(resolve, 2600));
assert.deepEqual(active(await results()), expected, "old live dataset migrated");

// Admin edits afterwards are kept on later requests.
const edited = { ...seed.questions[0], title: "Admin sorusu", isActive: true };
await store.setJSON(q("q1"), edited);
await new Promise(resolve => setTimeout(resolve, 2600)); // shared results cache window
assert.ok(active(await results()).includes("Admin sorusu"));
// Ankara keeps its own questions.
const ankara = await (await wordcloud(new Request("http://127.0.0.1/api/event-products/wordcloud?event=19-aralik-ankara-2026&action=results"), {})).json();
assert.deepEqual(active(ankara), ["Bu etkinlikten beklentilerin neler?", "Burada kimler var? Unvanını ve çalışma alanını yazar mısın?"]);
console.log("PASS İzmir 19 Aralık Wordcloud: new questions, old live dataset migrated once, admin edits kept, Ankara unchanged");
