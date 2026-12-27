// Run after npm run build. Two photos always come first, the rest change on each visit.
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";
import handler from "../.output/server/_ssr/ssr.mjs";

const photos = async (path) => {
  const response = await handler.fetch(
    new Request(`https://notwork.me${path}`, { headers: { accept: "text/html" } }),
    {},
    {},
  );
  assert.equal(response.status, 200);
  const row = (await response.text()).split('class="ep-thumbs')[1].split("</aside>")[0];
  return [...row.matchAll(/ src="\/community\/([\w/]+)\.jpg"/g)].map((match) => match[1]);
};

for (const path of ["/17-ocak", "/20-ocak", "/23-ocak"])
  test(`${path} opens with the same two photos and mixes the other three`, async () => {
    const visits = await Promise.all(Array.from({ length: 12 }, () => photos(path)));
    for (const row of visits) {
      assert.equal(row.length, 5);
      assert.deepEqual(row.slice(0, 2), path === "/23-ocak" ? ["22", "8"] : ["8", "22"]);
      assert.equal(new Set(row).size, 5);
      for (const file of row)
        await access(new URL(`../public/community/${file}.jpg`, import.meta.url));
    }
    assert.ok(new Set(visits.map(String)).size > 6);
  });
