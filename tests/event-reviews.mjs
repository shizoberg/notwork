import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { functionSandbox } from "./helpers/function-sandbox.mjs";
// Every event offered in the review form is accepted by the API, and a rating is required.
const page = await fs.readFile(
  new URL("../src/routes/etkinlik-degerlendirme.tsx", import.meta.url),
  "utf8",
);
const ids = [...page.matchAll(/\{ id: "([^"]+)", title:/g)].map((match) => match[1]);
assert.ok(ids.includes("19-aralik-2026"));
const sandbox = await functionSandbox();
const handler = (await sandbox.load("event-reviews")).default;
const send = async (input) =>
  (
    await handler(
      new Request("https://notwork.test/api/event-reviews", {
        method: "POST",
        body: JSON.stringify({ comment: "Güzeldi", rating: 4, consent: true, ...input }),
      }),
      {},
    )
  ).status;
for (const eventId of ids) assert.equal(await send({ eventId }), 201, eventId);
assert.equal(await send({ eventId: ids[0], rating: 0 }), 400);
await sandbox.cleanup();
console.log(`PASS event reviews: ${ids.length} events accepted, rating required`);
