// Run after npm run build. Every visit to a ticket page gets other photos from the pool.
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
  return [...row.matchAll(/ src="\/community\/ekim\/(\d+)\.jpg"/g)].map((match) => match[1]);
};

for (const path of ["/17-ocak", "/20-ocak", "/23-ocak"])
  test(`${path} shows five different photos, mixed anew on each visit`, async () => {
    const visits = await Promise.all(Array.from({ length: 12 }, () => photos(path)));
    for (const row of visits) {
      assert.equal(row.length, 5);
      assert.equal(new Set(row).size, 5);
      for (const file of row)
        await access(new URL(`../public/community/ekim/${file}.jpg`, import.meta.url));
    }
    assert.ok(new Set(visits.map(String)).size > 6);
  });
