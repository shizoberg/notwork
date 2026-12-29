import { decodeShare, encodeShare, shareText } from "./share-code.ts";
import { siteEvents, splitSiteEvents, type SiteEvent } from "./site-events.ts";

/** Who someone is at a notwork night. The order is part of shared links: only add to the end. */
export const roles = [
  {
    id: "on-sira",
    emoji: "🪑",
    answer: "Ön sıradan yer kaparım",
    name: "ön sıracı",
    text: "En öne oturur, tek cümle kaçırmaz.",
    colour: "#7fe3dd",
    photo: 4,
  },
  {
    id: "laf-acan",
    emoji: "👋",
    answer: "Tanımadığım biriyle laflarım",
    name: "laf açan",
    text: "Boş masayı beş dakikada doldurur.",
    colour: "#ffd1e5",
    photo: 20,
  },
  {
    id: "mikrofon",
    emoji: "🎤",
    answer: "Mikrofonun yerine bakarım",
    name: "mikrofon kapan",
    text: "Mikrofon salona uzanınca ilk kalkan el.",
    colour: "#ffe5a8",
    photo: 22,
  },
  {
    id: "gozlemci",
    emoji: "👀",
    answer: "Arkadan herkesi izlerim",
    name: "sessiz gözlemci",
    text: "Az konuşur, gecenin en iyi sorusunu sorar.",
    colour: "#d6c1ff",
    photo: 21,
  },
] as const;

export const wishes = [
  {
    id: "hikaye",
    emoji: "🎬",
    answer: "Dinlediğim bir hikaye",
    night: "sahne",
    why: "Sahnede 3 başarısızlık hikayesi dinlersin.",
  },
  {
    id: "konu",
    emoji: "🤫",
    answer: "Kimsenin konuşmadığı bir konu",
    night: "kulis",
    why: "İş hayatının konuşulmayanları sahnede isimsiz konuşulur.",
  },
  {
    id: "insan",
    emoji: "🤝",
    answer: "Yeni tanıştığım biri",
    night: "",
    why: "Match gece seni grubunla eşleştirir, tek gelsen de olur.",
  },
] as const;

export type NightCard = { name: string; job: string; role: number; event?: SiteEvent };

/** The night that fits the wish in this city, otherwise the first one there. */
export function nightFor(city: string, wish: number) {
  const inCity = splitSiteEvents().upcoming.filter((event) => event.city === city);
  const kind = wishes[wish]?.night;
  const event = (kind && inCity.find((item) => item.title.includes(kind))) || inCity[0];
  // Another night than the one wished for gets the reason that is true on every night.
  const fits = event && (!kind || event.title.includes(kind));
  return { event, why: event ? (fits ? wishes[wish] : wishes[2]).why : "" };
}

export const cardLimits = { name: 24, job: 32 };

export const cardCode = (card: NightCard) =>
  encodeShare([1, card.name, card.job, card.role, card.event?.id ?? ""]);

export function readCard(code: unknown): NightCard | null {
  const values = decodeShare(code);
  if (!values || values[0] !== 1) return null;
  const [, rawName, rawJob, role, eventId] = values;
  const name = shareText(rawName, cardLimits.name);
  if (!name || !Number.isInteger(role) || !roles[role as number]) return null;
  return {
    name,
    job: shareText(rawJob, cardLimits.job),
    role: role as number,
    event: siteEvents.find((event) => event.published && event.id === eventId),
  };
}

const dayFormat = (options: Intl.DateTimeFormatOptions) => (dateIso: string) =>
  new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", ...options }).format(
    new Date(`${dateIso}T12:00:00Z`),
  );
export const shortDay = dayFormat({ day: "numeric", month: "long" });
export const longDay = dayFormat({ day: "numeric", month: "long", weekday: "long" });

/** Letters are about .58 of the size wide in this typeface; m and w are much wider. */
const wordWidth = (word: string) => word.length * 0.58 + (word.match(/[mw]/gi)?.length ?? 0) * 0.36;
/** Letter height in percent of the card width, so that the longest word fits on its line. */
export const nameSize = (name: string) =>
  Math.min(24, 88 / Math.max(...name.split(" ").map(wordWidth), 0.58));
