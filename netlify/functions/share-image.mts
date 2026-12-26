import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Config } from "@netlify/functions";
import { initWasm, Resvg } from "@resvg/resvg-wasm";
import { readCard, roles, shortDay } from "../../src/lib/night-card.ts";
import {
  readWrapped,
  wrappedCover,
  wrappedNights,
  wrappedTitle,
} from "../../src/lib/wrapped-2026.ts";

// The picture chat apps show for a shared card. Drawn from the link alone; nothing is stored.
const asset = (name: string) => readFile(path.join(process.cwd(), name));
const ink = "#0d181d";
let ready: Promise<Uint8Array> | undefined;
const prepare = () =>
  (ready ??= (async () => {
    await initWasm(await asset("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
    return new Uint8Array(await asset("src/assets/SwellTR-Regular.otf"));
  })().catch((error) => {
    ready = undefined;
    throw error;
  }));

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`).toLocaleLowerCase("tr-TR");
/** Letters are about .56 of the size wide in this typeface. */
const fit = (text: string, width: number, largest: number) =>
  Math.min(largest, width / (Math.max(text.length, 1) * 0.56));
const line = (text: string, x: number, y: number, size: number, fill = ink) =>
  `<text x="${x}" y="${y}" font-family="SwellTR" font-size="${size.toFixed(1)}" fill="${fill}">${escape(text)}</text>`;

async function photo(file: string, x: number, y: number, size: number, id: string) {
  const data = (await asset(`public${file}`)).toString("base64");
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.06}"/></clipPath><image clip-path="url(#${id})" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${data}"/>`;
}

type Picture = { width: number; height: number; drawing: string } | null;
const wide = { width: 1200, height: 630 };
/** The size of a phone story. */
const tall = { width: 1080, height: 1920 };
const box = (x: number, y: number, width: number, height: number, fill: string, more = "") =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" ${more}/>`;
const track = (x: number, y: number, width: number, fill = ink, played = 0.64) =>
  box(x, y, width, 8, fill, 'rx="4" opacity=".2"') +
  box(x, y, width * played, 8, fill, 'rx="4"') +
  `<circle cx="${x + 15 + (width - 30) * played}" cy="${y + 4}" r="15" fill="${fill}"/>`;
const play = (x: number, y: number, r: number, fill: string, disc = ink) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${disc}"/><path d="M${x - r * 0.3} ${y - r * 0.48} L${x + r * 0.5} ${y} L${x - r * 0.3} ${y + r * 0.48} Z" fill="${fill}"/>`;

async function cardPicture(code: string | null, story: boolean): Promise<Picture> {
  // The preview of the page where a card is made: all four of them.
  if (code === "yeni") {
    const cards = await Promise.all(
      roles.map(
        async (role, index) =>
          `<g transform="rotate(${[-7, 4, -3, 8][index]} ${690 + index * 130} 330)">${box(560 + index * 130, 140, 270, 350, role.colour, 'rx="22"')}${await photo(`/community/${role.photo}.jpg`, 578 + index * 130, 158, 234, `new${index}`)}</g>`,
      ),
    );
    return {
      ...wide,
      drawing: `${box(0, 0, 1200, 630, "#ffffff")}${line("sen gecede", 60, 270, 92)}${line("kimsin?", 60, 365, 92)}${line("kartını yap, arkadaşına at", 62, 430, 32)}${line("notwork", 60, 570, 44)}${cards.join("")}`,
    };
  }
  const card = readCard(code);
  if (!card) return null;
  const role = roles[card.role];
  const { event } = card;
  const cover = `/community/${role.photo}.jpg`;
  const night = event ? `${shortDay(event.dateIso)}, ${event.city}` : "";
  if (story)
    return {
      ...tall,
      drawing: `${box(0, 0, 1080, 1920, role.colour)}${line("notwork", 110, 210, 64)}
        ${await photo(cover, 110, 280, 860, "cover")}
        ${line(card.name, 110, 1330, fit(card.name, 860, 190))}
        ${line(card.job ? `${role.name}, ${card.job}` : role.name, 110, 1410, fit(`${role.name}, ${card.job}`, 860, 56))}
        ${track(110, 1480, 860)}
        ${event ? line(event.title, 110, 1610, 72) + line(night, 110, 1680, 52) : ""}
        ${play(900, 1620, 66, role.colour)}
        ${line("notwork.me/kart", 110, 1800, 44)}`,
    };
  return {
    ...wide,
    drawing: `${box(0, 0, 1200, 630, role.colour)}${await photo(cover, 50, 50, 530, "cover")}
      ${line(role.name, 630, 108, 44)}
      ${line(card.name, 630, 262, fit(card.name, 520, 150))}
      ${card.job ? line(card.job, 630, 322, fit(card.job, 520, 42)) : ""}
      ${track(630, 392, 520)}
      ${event ? line(event.title, 630, 464, 46) + line(night, 630, 512, 36) : ""}
      ${line("notwork", 630, 578, 40)}${play(1112, 540, 40, role.colour)}`,
  };
}

const rings = (x: number, y: number, size: number) =>
  [
    [1, "#ffd1e5"],
    [0.7, "#2440a8"],
    [0.4, "#ffe5a8"],
  ]
    .map(
      ([part, fill]) => `<circle cx="${x}" cy="${y}" r="${size * Number(part)}" fill="${fill}"/>`,
    )
    .join("");

async function wrappedPicture(code: string | null, story: boolean): Promise<Picture> {
  const coral = "#e9543f";
  if (code === "2026")
    return {
      ...wide,
      drawing: `${box(0, 0, 1200, 630, coral)}${rings(1010, 315, 400)}${line("notwork", 60, 220, 104, "#fff")}${line("wrapped", 60, 330, 128, "#ffe5a8")}${line("2026", 60, 480, 150, "#fff")}${line("bu yıl neler oldu?", 62, 560, 40, "#fff")}`,
    };
  const mine = readWrapped(code);
  if (!mine) return null;
  const count = mine.nights.length;
  const title = wrappedTitle(count);
  const cover = wrappedCover(mine);
  const played = count / wrappedNights.length;
  const big = count ? `${count} gece` : "2027";
  const wine = "#4a0f18";
  if (story)
    return {
      ...tall,
      drawing: `${box(0, 0, 1080, 1920, wine)}${line("notwork wrapped 2026", 110, 210, 60, "#fff")}
        ${await photo(cover, 110, 280, 860, "cover")}
        ${line(mine.name, 110, 1330, fit(mine.name, 860, 190), "#fff")}
        ${line(title.name, 110, 1410, 56, "#ffd1e5")}
        ${track(110, 1480, 860, "#fff", played)}
        ${line(big, 110, 1620, 92, "#7fe3dd")}
        ${line(title.text, 110, 1690, fit(title.text, 680, 44), "#fff")}
        ${play(900, 1620, 66, wine, "#fff")}
        ${line("notwork.me/wrapped", 110, 1800, 44, "#ffe5a8")}`,
    };
  return {
    ...wide,
    drawing: `${box(0, 0, 1200, 630, wine)}${await photo(cover, 50, 50, 530, "cover")}
      ${line("notwork wrapped 2026", 630, 108, 40, "#ffe5a8")}
      ${line(mine.name, 630, 262, fit(mine.name, 520, 150), "#fff")}
      ${line(title.name, 630, 322, 42, "#ffd1e5")}
      ${track(630, 392, 520, "#fff", played)}
      ${line(big, 630, 490, 72, "#7fe3dd")}
      ${line("notwork.me", 630, 578, 36, "#fff")}${play(1112, 540, 40, wine, "#fff")}`,
  };
}

export default async (request: Request) => {
  if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });
  const params = new URL(request.url).searchParams;
  try {
    const story = params.get("boy") === "hikaye";
    const picture =
      (await cardPicture(params.get("kart"), story)) ??
      (await wrappedPicture(params.get("wrapped"), story));
    if (!picture) return new Response("Kart bulunamadı", { status: 404 });
    const font = await prepare();
    const { width, height, drawing } = picture;
    const png = new Resvg(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${drawing}</svg>`,
      {
        font: {
          fontBuffers: [font],
          defaultFontFamily: "SwellTR",
          loadSystemFonts: false,
        } as never,
      },
    )
      .render()
      .asPng();
    return new Response(new Uint8Array(png), {
      headers: {
        "content-type": "image/png",
        "cache-control": "public, max-age=86400, s-maxage=604800",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.error("share image", error instanceof Error ? error.message : "unknown");
    // A chat preview with the general picture is better than none.
    return new Response(null, { status: 302, headers: { location: "/notwork-social.png" } });
  }
};

export const config: Config = { path: "/api/share-image" };
