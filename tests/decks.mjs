// Run after npm run build. Every presentation opens, and its bar names each slide in order.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import handler from "../.output/server/_ssr/ssr.mjs";

const get = (path) =>
  handler.fetch(
    new Request(`https://notwork.me${path}`, { headers: { accept: "text/html" } }),
    {},
    {},
  );
const source =
  (await readFile(new URL("../src/components/Decks.tsx", import.meta.url), "utf8")) +
  (await readFile(new URL("../src/components/Deck.tsx", import.meta.url), "utf8"));
const named = (start) => {
  const list = source
    .slice(source.indexOf(start))
    .match(/(?:slides=\{|slides = )\[([\s\S]*?)\n\s*\]/);
  return [...list[1].matchAll(/\["([^"]+)", "[^"]+"\]/g)].map((match) => match[1]);
};
const decks = {
  "/sunum": "const slides = [",
  "/sunum/sahne": "function SahneDeck",
  "/sunum/fast": "function FastDeck",
  "/sunum/kulis": "function KulisDeck",
  "/sunum/nodes": "function NodesDeck",
  "/sunum/sponsor": "function SponsorDeck",
};

test("each deck shows its named slides in order", async () => {
  const index = await (await get("/sunumlar")).text();
  for (const [path, start] of Object.entries(decks)) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    const page = await response.text();
    const shown = [...page.matchAll(/<section id="([^"]+)" class="sn-slide/g)].map((m) => m[1]);
    assert.deepEqual(shown, named(start), path);
    assert.ok(index.includes(`href="${path}"`), path);
  }
});

test("an unknown deck is not found", async () => {
  assert.equal((await get("/sunum/yok")).status, 404);
});

test("the defined proposal opens by its link only", async () => {
  const page = await (await get("/defined")).text();
  assert.equal([...page.matchAll(/<section id="d-[^"]+" class="sn-slide/g)].length, 9);
  assert.match(page, /noindex/);
  assert.match(page, /45\.000₺/);
  assert.ok(!(await (await get("/sunumlar")).text()).includes("/defined"));
});
