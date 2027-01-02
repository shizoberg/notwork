// One list for the homepage agenda and the "upcoming / past" split, decided by date, never by hand.
// To announce an event, add it here with published: true.
export type SiteEvent = {
  id: string;
  dateIso: string;
  title: string;
  city: string;
  venue: string;
  time?: string;
  /** When the night ends. Calendars and search engines get it with `time`. */
  endTime?: string;
  /** Lowest ticket price, shown on the upcoming card. */
  price?: string;
  /** Included in the ticket, shown next to the price. */
  perk?: string;
  href?: string;
  image: string;
  published: boolean;
};

export const siteEvents: SiteEvent[] = [
  {
    id: "23-ocak-2027",
    dateIso: "2027-01-23",
    title: "notwork kulis",
    city: "İzmir",
    venue: "Sosyal Sahne · Folkart Time",
    time: "20.30",
    endTime: "23.30",
    price: "600₺",
    href: "/23-ocak",
    image: "/events/23-ocak-2027/afis.jpg",
    published: true,
  },
  {
    id: "17-ocak-2027",
    dateIso: "2027-01-17",
    title: "notwork sahne",
    city: "İzmir",
    venue: "Sosyal Sahne · Folkart Time",
    time: "20.00",
    endTime: "23.00",
    price: "850₺",
    perk: "içecek dahil",
    href: "/17-ocak",
    image: "/events/17-ocak-2027/afis-sosyal-sahne.jpg",
    published: true,
  },
  {
    id: "20-ocak-2027",
    dateIso: "2027-01-20",
    title: "notwork sahne",
    city: "Ankara",
    venue: "El Paso Batıkent",
    time: "20.00",
    endTime: "23.00",
    price: "600₺",
    href: "/20-ocak",
    image: "/events/20-ocak-2027/afis.jpg",
    published: true,
  },
  {
    id: "19-aralik-2026",
    dateIso: "2026-12-19",
    title: "notwork fast",
    city: "İzmir",
    venue: "Sosyal Sahne",
    href: "/19-aralik",
    image: "/events/19-aralik-2026/01.jpg",
    published: true,
  },
  {
    id: "14-aralik-2026",
    dateIso: "2026-12-14",
    title: "notwork sahne",
    city: "Ankara",
    venue: "Atılım Üniversitesi",
    href: "/14-aralik",
    image: "/community/8.jpg",
    published: true,
  },
  {
    id: "12-aralik-2026",
    dateIso: "2026-12-12",
    title: "notwork sahne",
    city: "Münih",
    venue: "Kulturhaus Milbertshofen",
    href: "/de/12-aralik",
    image: "/brand/notwork-munich-12-december.png",
    published: true,
  },
  {
    id: "22-kasim-2026",
    dateIso: "2026-11-22",
    title: "notwork sahne",
    city: "İzmir",
    venue: "Rene Lokal",
    href: "/22-kasim",
    image: "/events/22-kasim-2026/01.jpg",
    published: true,
  },
  {
    id: "11-ekim-2026",
    dateIso: "2026-10-11",
    title: "notwork sahne",
    city: "İzmir",
    venue: "Rene Lokal",
    href: "/11-ekim",
    image: "/events/11-ekim-2026/01.jpg",
    published: true,
  },
  {
    id: "17-eylul-2026",
    dateIso: "2026-09-17",
    title: "notwork fast",
    city: "İzmir",
    venue: "Köşk Alsancak",
    href: "/17-eylul",
    image: "/events/17-eylul-2026/01.jpg",
    published: true,
  },
];

/** Today's calendar day in Türkiye, as YYYY-MM-DD, so an event stays "upcoming" through its own evening. */
export const todayInTurkey = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

export const isUpcoming = (dateIso: string, now = new Date()) =>
  dateIso.slice(0, 10) >= todayInTurkey(now);

export function splitSiteEvents(now = new Date()) {
  const events = siteEvents.filter((event) => event.published);
  return {
    upcoming: events
      .filter((event) => isUpcoming(event.dateIso, now))
      .sort((a, b) => a.dateIso.localeCompare(b.dateIso)),
    past: events
      .filter((event) => !isUpcoming(event.dateIso, now))
      .sort((a, b) => b.dateIso.localeCompare(a.dateIso)),
  };
}
