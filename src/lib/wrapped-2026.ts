import { decodeShare, encodeShare, shareText } from "./share-code.ts";

/** The 2026 nights as listed on /etkinlikler. The year is over: links count on this order, so keep it.
    `people` is the published attendance; "at least" figures are marked with `over`. */
export const wrappedNights: {
  id: string;
  dateIso: string;
  title: string;
  city: string;
  venue: string;
  photo: string;
  people?: number;
  over?: boolean;
}[] = [
  {
    id: "16-ocak",
    dateIso: "2026-01-16",
    title: "Ocak buluşması",
    city: "İzmir",
    venue: "İstinyeArt",
    photo: "/community/20.jpg",
    people: 40,
    over: true,
  },
  {
    id: "10-subat",
    dateIso: "2026-02-10",
    title: "Şubat gecesi",
    city: "İzmir",
    venue: "İstinyeArt",
    photo: "/community/23.jpg",
    people: 45,
    over: true,
  },
  {
    id: "13-mart",
    dateIso: "2026-03-13",
    title: "Mart buluşması",
    city: "İzmir",
    venue: "İstinyeArt",
    photo: "/community/19.jpg",
    people: 55,
    over: true,
  },
  {
    id: "10-nisan",
    dateIso: "2026-04-10",
    title: "Nisan sahnesi",
    city: "İzmir",
    venue: "İstinyeArt",
    photo: "/community/27.jpg",
    people: 45,
    over: true,
  },
  {
    id: "22-mayis",
    dateIso: "2026-05-22",
    title: "Mayıs buluşması",
    city: "İzmir",
    venue: "İstinyeArt",
    photo: "/community/21.jpg",
    people: 50,
    over: true,
  },
  {
    id: "14-temmuz",
    dateIso: "2026-07-14",
    title: "notwork",
    city: "İzmir",
    venue: "Mahal Bomonti",
    photo: "/community/26.jpg",
    people: 70,
    over: true,
  },
  {
    id: "21-agustos",
    dateIso: "2026-08-21",
    title: "notwork",
    city: "İzmir",
    venue: "House of Rene Lokal",
    photo: "/community/25.jpg",
    people: 100,
    over: true,
  },
  {
    id: "17-eylul",
    dateIso: "2026-09-17",
    title: "notwork fast",
    city: "İzmir",
    venue: "Köşk Alsancak",
    photo: "/community/2.jpg",
    people: 90,
  },
  {
    id: "11-ekim",
    dateIso: "2026-10-11",
    title: "notwork sahne",
    city: "İzmir",
    venue: "Rene Lokal",
    photo: "/community/24.jpg",
    people: 94,
  },
  {
    id: "22-kasim",
    dateIso: "2026-11-22",
    title: "notwork sahne",
    city: "İzmir",
    venue: "Rene Lokal",
    photo: "/community/14.jpg",
    people: 109,
  },
  {
    id: "12-aralik",
    dateIso: "2026-12-12",
    title: "notwork sahne",
    city: "Münih",
    venue: "Kulturhaus Milbertshofen",
    photo: "/community/22.jpg",
  },
  {
    id: "14-aralik",
    dateIso: "2026-12-14",
    title: "notwork sahne",
    city: "Ankara",
    venue: "Atılım Üniversitesi",
    photo: "/community/8.jpg",
  },
  {
    id: "19-aralik",
    dateIso: "2026-12-19",
    title: "notwork fast",
    city: "İzmir",
    venue: "Sosyal Sahne",
    photo: "/community/17.jpg",
    people: 84,
  },
];

function ranked(key: "city" | "venue") {
  const counts = new Map<string, number>();
  for (const night of wrappedNights) counts.set(night[key], (counts.get(night[key]) ?? 0) + 1);
  return [...counts]
    .map(([name, nights]) => ({ name, nights }))
    .sort((a, b) => b.nights - a.nights);
}

export const wrapped = {
  cities: ranked("city"),
  venues: ranked("venue"),
  /** Attendances, not people: someone who came twice counts twice. */
  visits: wrappedNights.reduce((sum, night) => sum + (night.people ?? 0), 0),
  fullest: wrappedNights.reduce((most, night) =>
    (night.people ?? 0) > (most.people ?? 0) ? night : most,
  ),
};

const titles = [
  { from: 0, name: "2027'nin yeni yüzü", text: "2026'yı kaçırdın. İlk gecen hazır." },
  { from: 1, name: "tek gecelik efsane", text: "Bir kez geldin, tadı kaldı." },
  { from: 2, name: "tanıdık yüz", text: "Kapıda selam verdiğin birileri var." },
  { from: 4, name: "müdavim", text: "Yerini artık kimse sormuyor." },
  { from: 8, name: "evin insanı", text: "Sandalyeleri dizsen kimse şaşırmaz." },
];

export type MyWrapped = { name: string; nights: number[] };

export function wrappedTitle(count: number) {
  return titles.filter((title) => count >= title.from).at(-1) ?? titles[0];
}

export const wrappedCode = ({ name, nights }: MyWrapped) => encodeShare([2026, name, ...nights]);

export function readWrapped(code: unknown): MyWrapped | null {
  const values = decodeShare(code);
  if (!values || values[0] !== 2026) return null;
  const name = shareText(values[1], 24);
  const nights = values
    .slice(2)
    .filter(
      (index): index is number => Number.isInteger(index) && !!wrappedNights[index as number],
    );
  return name ? { name, nights: [...new Set(nights)].sort((a, b) => a - b) } : null;
}

/** Pictures of the evening itself, without faces: something to eat, something on the table, the place. */
const covers = [
  ...["kurabiye", "kurabiyeler", "tepsi", "kese", "kase", "firin"],
  ...["laptop", "mikrofon", "afis", "kalemler", "anahtarlik"],
  ...["perde", "agac"],
].map((name) => `/community/wrapped-${name}.jpg`);
export const crowdPhoto = "/community/wrapped-kurabiyeler.jpg";

/** The cover of a card. Drawn from the card itself, so a link and its picture always show the same one. */
export function wrappedCover(mine: MyWrapped) {
  let seed = 2166136261;
  for (const char of wrappedCode(mine)) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  seed = Math.imul(seed ^ (seed >>> 15), 2246822519);
  return covers[((seed ^ (seed >>> 13)) >>> 0) % covers.length];
}

/** The invitation is shown on the site until this day; the page itself stays open. */
export const wrappedSeasonEnds = "2027-01-31";
