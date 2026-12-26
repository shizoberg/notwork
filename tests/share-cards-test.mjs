import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { after, before, test } from "node:test";
import { functionSandbox } from "./helpers/function-sandbox.mjs";

let sandbox, draw, card, wrapped, share;
before(async () => {
  sandbox = await functionSandbox({});
  draw = (await sandbox.load("share-image")).default;
  card = await sandbox.loadLib("night-card");
  wrapped = await sandbox.loadLib("wrapped-2026");
  share = await sandbox.loadLib("share-code");
});
after(() => sandbox.cleanup());
const get = (query) => draw(new Request(`https://notwork.me/api/share-image?${query}`));
const encode = (values) => share.encodeShare(values);

test("a card survives its link, Turkish letters included", () => {
  const code = card.cardCode({ name: "Işıl Çağ", job: "yazılımcı", role: 2 });
  assert.match(code, /^[\w-]+$/);
  assert.deepEqual(
    { ...card.readCard(code), event: undefined },
    { name: "Işıl Çağ", job: "yazılımcı", role: 2, event: undefined },
  );
});

test("links, markup, phone numbers and broken codes are refused", async () => {
  for (const name of ["www.x", "a.com", "0555123", "<b>x", "", "x".repeat(25)])
    assert.equal(card.readCard(encode([1, name, "", 0, ""])), null, name);
  for (const code of ["zz<", "", "abcd", "a".repeat(400), encode({}), encode([1, "Ada", "", 9, ""])])
    assert.equal(card.readCard(code), null);
  assert.equal(card.readCard(encode([1, "Ada", "http://x.co", 0, ""])).job, "");
  assert.equal(card.readCard(encode([1, "Ada", "", 0, "yok"])).event, undefined);
  assert.equal((await get("kart=zz<")).status, 404);
  assert.equal((await get("")).status, 404);
});

test("wrapped keeps only real nights, once each", () => {
  const code = encode([2026, "Ada", 9, 1, 1, 99, -1, "x"]);
  assert.deepEqual(wrapped.readWrapped(code), { name: "Ada", nights: [1, 9] });
  assert.equal(wrapped.readWrapped(encode([1, "Ada", 1])), null);
  assert.equal(wrapped.wrappedTitle(0).name, "2027'nin yeni yüzü");
  assert.equal(wrapped.wrappedTitle(13).name, "evin insanı");
});

test("wrapped figures match the listed nights", () => {
  const dates = wrapped.wrappedNights.map((night) => night.dateIso);
  assert.deepEqual(dates, [...dates].sort());
  assert.ok(dates.every((date) => date.startsWith("2026-")));
  assert.equal(wrapped.wrapped.fullest.id, "22-kasim");
});

test("a wrapped card keeps its cover, and people get different ones", () => {
  const seen = new Set([wrapped.crowdPhoto]);
  for (let index = 0; index < 400; index += 1) {
    const mine = { name: `Ada ${index}`, nights: [index % 13] };
    const cover = wrapped.wrappedCover(mine);
    assert.equal(cover, wrapped.wrappedCover(wrapped.readWrapped(wrapped.wrappedCode(mine))));
    seen.add(cover);
  }
  assert.equal(seen.size, 13);
  for (const photo of seen)
    assert.ok(existsSync(new URL(`../public${photo}`, import.meta.url)), photo);
});

test("pictures come out in preview and story size", async () => {
  const size = async (query) => {
    const response = await get(query);
    assert.equal(response.headers.get("content-type"), "image/png", query);
    const bytes = Buffer.from(await response.arrayBuffer());
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  };
  const mine = card.cardCode({ name: "Ada", job: "", role: 1 });
  const year = wrapped.wrappedCode({ name: "Ada", nights: [0, 3] });
  for (const query of ["kart=yeni", "wrapped=2026", `kart=${mine}`, `wrapped=${year}`])
    assert.deepEqual(await size(query), [1200, 630]);
  for (const query of [`kart=${mine}&boy=hikaye`, `wrapped=${year}&boy=hikaye`])
    assert.deepEqual(await size(query), [1080, 1920]);
});

test("names stay out of what we measure", () => {
  assert.equal(share.measuredPath("/kart/WzEs"), "/kart/paylasilan");
  assert.equal(share.measuredPath("/wrapped/WzEs"), "/wrapped/paylasilan");
  for (const path of ["/kart", "/wrapped", "/17-ocak"]) assert.equal(share.measuredPath(path), path);
});
