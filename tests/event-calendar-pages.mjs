// Run after npm run build. The calendar button, file and search data of the event pages on sale.
import assert from "node:assert/strict";
import test from "node:test";
import handler from "../.output/server/_ssr/ssr.mjs";

// The pages must be on sale whenever this runs.
test.mock.timers.enable({ apis: ["Date"], now: new Date("2027-01-10T12:00:00+03:00") });
const get = (path) =>
  handler.fetch(new Request(`https://notwork.me${path}`, { headers: { accept: "*/*" } }), {}, {});

for (const [path, city, start, end, prices] of [
  ["/17-ocak", "İzmir", "20270117T170000Z", "20270117T200000Z", [850, 1500]],
  ["/20-ocak", "Ankara", "20270120T170000Z", "20270120T200000Z", [600, 1100]],
  ["/23-ocak", "İzmir", "20270123T173000Z", "20270123T203000Z", [600, 1100]],
]) {
  test(`${path} can be added to a calendar and found by search`, async () => {
    const html = await (await get(path)).text();
    assert.ok(html.includes("Takvime ekle"));
    assert.ok(html.includes(`href="/takvim${path}.ics"`));

    const response = await get(`/takvim${path}.ics`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "text/calendar; charset=utf-8");
    const file = await response.text();
    assert.ok(file.includes(`DTSTART:${start}\r\nDTEND:${end}\r\n`));

    const data = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
      .flatMap((match) => JSON.parse(match[1])["@graph"])
      .find((item) => item["@type"] === "Event");
    const stamp = (time) => new Date(time).toISOString().replace(/[-:]|\.\d+/g, "");
    assert.equal(stamp(data.startDate), start);
    assert.equal(stamp(data.endDate), end);
    assert.equal(data.location.address.addressRegion, city);
    assert.deepEqual([data.offers.lowPrice, data.offers.highPrice], prices);
  });
}

test("past events and unknown files offer no calendar", async () => {
  assert.ok(!(await (await get("/22-kasim")).text()).includes("Takvime ekle"));
  assert.equal((await get("/takvim/22-kasim.ics")).status, 404);
  assert.equal((await get("/takvim/yok.ics")).status, 404);
});
