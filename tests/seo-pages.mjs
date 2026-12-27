// Run after npm run build. What search engines read: titles, addresses, sitemap and structured data.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import handler from "../.output/server/_ssr/ssr.mjs";
import { llmsText } from "../src/lib/llms.ts";
import { siteEvents } from "../src/lib/site-events.ts";

// The January events must be on sale whenever this runs.
test.mock.timers.enable({ apis: ["Date"], now: new Date("2027-01-10T12:00:00+03:00") });
const get = (path) =>
  handler.fetch(
    new Request(`https://notwork.me${path}`, { headers: { accept: "text/html" } }),
    {},
    {},
  );
const structuredData = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap(
    (match) => {
      const data = JSON.parse(match[1]);
      return data["@graph"] ?? [data];
    },
  );
const sitemap = [
  ...(await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8")).matchAll(
    /<loc>https:\/\/notwork\.me(.*?)<\/loc>/g,
  ),
].map((match) => match[1]);

test("every sitemap page opens, may be indexed and names itself as the original", async () => {
  const titles = new Map();
  for (const path of sitemap) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(!/name="robots" content="noindex/.test(html), path);
    assert.ok(html.includes(`rel="canonical" href="https://notwork.me${path}"`), path);
    assert.match(html, /<meta name="description" content="[^"]{40,}"/, path);
    const title = html.match(/<title[^>]*>(.*?)<\/title>/)[1];
    assert.ok(!titles.has(title), `${path} and ${titles.get(title)} share a title`);
    titles.set(title, path);
  }
});

test("every published event page is in the sitemap", () => {
  for (const { href, published } of siteEvents)
    if (href && published) assert.ok(sitemap.includes(href), href);
});

test("event pages on sale give date, place and prices to search engines", async () => {
  for (const [path, city, start, end, prices] of [
    ["/17-ocak", "İzmir", "2027-01-17T20:00:00+03:00", "2027-01-17T23:00:00+03:00", [850, 1500]],
    ["/20-ocak", "Ankara", "2027-01-20T20:00:00+03:00", "2027-01-20T23:00:00+03:00", [600, 1100]],
    ["/23-ocak", "İzmir", "2027-01-23T20:30:00+03:00", "2027-01-23T23:30:00+03:00", [600, 1100]],
  ]) {
    const data = structuredData(await (await get(path)).text());
    const event = data.find((item) => item["@type"] === "Event");
    assert.deepEqual([event.startDate, event.endDate], [start, end]);
    assert.equal(event.location.address.addressRegion, city);
    assert.deepEqual([event.offers.lowPrice, event.offers.highPrice], prices);
    const trail = data.find((item) => item["@type"] === "BreadcrumbList").itemListElement;
    assert.deepEqual(
      trail.map((step) => step.item),
      [
        "https://notwork.me/",
        "https://notwork.me/etkinlikler",
        `https://notwork.me${city === "Ankara" ? "/ankara" : "/izmir"}-networking-etkinligi`,
        `https://notwork.me${path}`,
      ],
    );
  }
});

test("each place's page lists only its own nights and every Turkish page links to all of them", async () => {
  const home = await (await get("/")).text();
  const nights = ["/17-ocak", "/20-ocak", "/23-ocak", "/19-aralik", "/14-aralik", "/de/12-aralik"];
  for (const [path, own] of [
    ["/turkiye-networking-etkinlikleri", nights.slice(0, 5)],
    ["/izmir-networking-etkinligi", ["/17-ocak", "/23-ocak", "/19-aralik"]],
    ["/ankara-networking-etkinligi", ["/20-ocak", "/14-aralik"]],
    ["/munih-networking-etkinligi", ["/de/12-aralik"]],
  ]) {
    const html = await (await get(path)).text();
    // The menu shows upcoming nights of every city, so only the page's own content counts.
    const main = html.split("<main")[1].split("</main>")[0];
    assert.deepEqual(
      nights.filter((night) => main.includes(`href="${night}"`)),
      own,
      path,
    );
    assert.ok(sitemap.includes(path), path);
    assert.ok(home.includes(`href="${path}"`), path);
  }
});

test("the pages that explain notwork answer in plain text and name their date", async () => {
  const about = await (await get("/notwork-nedir")).text();
  assert.ok(about.includes("notwork, İzmir&#x27;den çıkan bir network club."));
  assert.ok(about.includes("<table"));
  const guide = await (await get("/networking-rehberi")).text();
  const article = structuredData(guide).find((item) => item["@type"] === "Article");
  assert.ok(guide.includes(`<time dateTime="${article.dateModified}"`));
  assert.ok((await (await get("/gecmis/10-nisan")).text()).includes("hatalardan öğrenilenleri"));
});

test("question data matches the questions on the page", async () => {
  for (const path of ["/", "/17-ocak", "/notwork-nedir", "/ankara-networking-etkinligi"]) {
    const html = await (await get(path)).text();
    const faq = structuredData(html).filter((item) => item["@type"] === "FAQPage");
    const shown = html
      .split('class="fq"')[1]
      .split("</section>")[0]
      .match(/<summary/g);
    assert.equal(faq.length, 1, path);
    assert.equal(faq[0].mainEntity.length, shown.length, path);
  }
});

test("llms.txt follows the event list by itself", async () => {
  const response = await get("/llms.txt");
  assert.match(response.headers.get("content-type"), /^text\/plain/);
  const [next, past] = (await response.text()).split("## Son etkinlikler");
  for (const path of ["/17-ocak", "/20-ocak", "/23-ocak"])
    assert.ok(next.includes(`(https://notwork.me${path})`), path);
  assert.ok(past.includes("https://notwork.me/19-aralik"));
  assert.ok(
    !llmsText(new Date("2027-01-18T12:00:00+03:00")).split("## Son")[0].includes("/17-ocak"),
  );
});

test("a ticket page answers the usual questions while tickets are on sale", async () => {
  assert.ok((await (await get("/17-ocak")).text()).includes("Bileti iptal edebilir miyim?"));
  assert.ok(!(await (await get("/22-kasim")).text()).includes("Bileti iptal edebilir miyim?"));
});

test("a ticket page loads one photo first and the rest later", async () => {
  const html = await (await get("/17-ocak")).text();
  const preloads = [...html.matchAll(/<link rel="preload" as="image"[^>]*>/g)];
  assert.equal(preloads.length, 1);
  assert.match(preloads[0][0], /netlify\/images/);
});
