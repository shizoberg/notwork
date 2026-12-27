import {novemberEventPhotos} from "@/lib/november-event-photos";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { munichEvent } from "@/lib/munich-event";
import { isUpcoming, splitSiteEvents } from "@/lib/site-events";
import { CityFilter } from "@/components/CityFilter";
import { CardInvite } from "@/components/NightCard";
import { UpcomingCard, type Language } from "@/components/HomeAgenda";
import { RevealText } from "@/components/HomeMotion";
import { englishArchive, germanArchive } from "@/lib/home-language";
import { photoSizes } from "@/lib/photo";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/etkinlikler")({
  head: () =>
    createSeo({
      title: "Etkinlik Takvimi: İzmir, Ankara ve Münih | notwork",
      description:
        "notwork'ün bütün etkinlikleri tek takvimde: yaklaşan gecelerin tarihi, mekanı ve bileti, İzmir, Ankara ve Münih'teki geçmiş geceler.",
      path: "/etkinlikler",
      keywords: [
        "İzmir networking etkinlikleri",
        "İzmir network etkinliği",
        "İzmir etkinlik takvimi",
        "Ankara networking etkinlikleri",
        "Münih networking etkinlikleri",
      ],
    }),
  component: EventsCatalogPage,
});

type EventCatalogItem = {
  id: string;
  dateIso: string;
  date: string;
  year: string;
  venue: string;
  title: string;
  summary: string;
  participants: string;
  tags: string[];
  href?: string;
  accent: string;
  image: string;
  imagePosition?: string;
};


export const catalogEvents: EventCatalogItem[] = [
  { id: "17-ocak-2027", dateIso: "2027-01-17", date: "17 Ocak 2027", year: "2027", venue: "Rene Lokal", title: "notwork sahne", summary: "Başarısızlık hikayeleri ve Match ile networking.", participants: "", tags: ["İzmir", "Sahne"], href: "/17-ocak", accent: "from-[#071416] via-[#6b304e] to-[#d8c6ff]", image: "/community/14.jpg" },
  { id: "20-ocak-2027", dateIso: "2027-01-20", date: "20 Ocak 2027", year: "2027", venue: "El Paso Batıkent · Ankara", title: "notwork sahne", summary: "Başarısızlık hikayeleri ve Match ile networking.", participants: "", tags: ["Ankara", "Sahne"], href: "/20-ocak", accent: "from-[#071416] via-[#6b304e] to-[#d8c6ff]", image: "/community/8.jpg" },
  { id: "23-ocak-2027", dateIso: "2027-01-23", date: "23 Ocak 2027", year: "2027", venue: "Sosyal Sahne · Folkart Time", title: "notwork kulis", summary: "Mobbing hikayeleri sahnede, uzman yorumuyla.", participants: "", tags: ["İzmir", "Sahne"], href: "/23-ocak", accent: "from-[#071416] via-[#6b304e] to-[#d8c6ff]", image: "/community/22.jpg" },
  { id: "14-aralik-2026", dateIso: "2026-12-14", date: "14 Aralık 2026 · 13.30", year: "2026", venue: "Atılım Üniversitesi · Ankara", title: "notwork sahne", summary: "Ankara'da başarısızlık hikâyeleri ve networking.", participants: "", tags: ["Ankara", "Networking", "notwork match", "WordCloud"], href: "/14-aralik", accent: "from-[#071416] via-[#6b304e] to-[#d8c6ff]", image: "/community/8.jpg" },
  {
    id: "22-kasim-2026",
    dateIso: "2026-11-22",
    date: "22 Kasım 2026",
    year: "2026",
    venue: "Rene Lokal",
    title: "notwork sahne",
    summary: "Başarısızlık hikâyeleri, interaktif WordCloud ve notwork match ile networking.",
    participants: "109 katılımcı",
    tags: ["Rene Lokal", "WordCloud", "notwork match", "Networking"],
    href: "/22-kasim",
    accent: "from-[#071416] via-[#6b304e] to-[#d8c6ff]",
    image: novemberEventPhotos[0] || "/community/8.jpg",
    imagePosition: "center 38%",
  },

  {
    id: "19-aralik-2026",
    dateIso: "2026-12-19",
    date: "19 Aralık 2026 · 20.30",
    year: "2026",
    venue: "Sosyal Sahne | Bornova",
    title: "notwork fast",
    summary: "Match, Five ve DJ ile hızlı networking.",
    participants: "84 katılımcı",
    tags: ["Sosyal Sahne | Bornova", "Networking"],
    href: "/19-aralik",
    accent: "from-[#071416] via-[#245f66] to-[#d8c6ff]",
    image: "/community/17.jpg",
  },
  {
    id: "11-ekim-2026",
    dateIso: "2026-10-11",
    date: "11 Ekim 2026",
    year: "2026",
    venue: "Rene Lokal",
    title: "notwork sahne",
    summary:
      "Dört ilham veren başarısızlık hikâyesi, canlı WordCloud ve iki networking arasında ntw.match.lab deneyimi.",
    participants: "94 katılımcı",
    tags: ["Rene Lokal", "WordCloud", "notwork match", "4 konuşmacı"],
    href: "/11-ekim",
    accent: "from-[#071416] via-[#6b304e] to-[#d8c6ff]",
    image: "/community/8.jpg",
    imagePosition: "center 38%",
  },
  {
    id: "17-eylul-2026",
    dateIso: "2026-09-17",
    date: "17 Eylül 2026",
    year: "2026",
    venue: "Köşk Alsancak",
    title: "notwork fast",
    summary:
      "ntw.match.lab, ntw.five ve DJ deneyimini aynı lineer akışta birleştiren yeni nesil notwork gecesi.",
    participants: "90 katılımcı",
    tags: ["Köşk Alsancak", "notwork match", "ntw.five", "DJ"],
    href: "/17-eylul",
    accent: "from-[#071416] via-[#245f66] to-[#d8c6ff]",
    image: "/community/17.jpg",
    imagePosition: "center 42%",
  },
  {
    id: "21-agustos-2026",
    dateIso: "2026-08-21",
    date: "21 Ağustos 2026",
    year: "2026",
    venue: "House of Rene Lokal",
    title: "notwork",
    summary:
      "Rene Lokal’de notwork match, WordCloud, röportajlar ve etkinlik sonrası networking akışıyla büyüyen notwork gecesi.",
    participants: "100+ katılımcı",
    tags: ["Rene Lokal", "notwork match", "WordCloud", "Networking"],
    href: "/21agustos",
    accent: "from-[#0f2f35] via-[#2f9aa5] to-[#8fcbd0]",
    image: "/community/25.jpg",
    imagePosition: "center 46%",
  },
  {
    id: "14-temmuz-2026",
    dateIso: "2026-07-14",
    date: "14 Temmuz 2026",
    year: "2026",
    venue: "Mahal Bomonti İzmir",
    title: "notwork",
    summary:
      "İnteraktif sahne, 4 sunucu, networking free time ve topluluk ağıyla ilerleyen özel notwork gecesi.",
    participants: "70+ katılımcı",
    tags: ["Mahal Bomonti", "Konuşmacılar", "Networking ağı"],
    href: "/14temmuz",
    accent: "from-[#142643] via-[#111827] to-[#0f172a]",
    image: "/community/26.jpg",
    imagePosition: "center 42%",
  },
  {
    id: "22-mayis",
    dateIso: "2026-05-22",
    date: "22 Mayıs 2026",
    year: "2026",
    venue: "İstinyeArt İzmir",
    title: "notwork · Mayıs buluşması",
    summary:
      "Kariyer ve üretim süreçlerinde olduramadıklarımızı, sonra kurulan yeni yolları konuştuğumuz samimi gece.",
    participants: "50+ katılımcı",
    tags: ["İstinyeArt", "Kariyer", "Üretim"],
    accent: "from-[#173f68] via-[#265f73] to-[#8fcbd0]",
    image: "/community/14.jpg",
    imagePosition: "center 38%",
  },
  {
    id: "10-nisan",
    dateIso: "2026-04-10",
    date: "10 Nisan 2026",
    year: "2026",
    venue: "İstinyeArt İzmir",
    title: "notwork · Nisan sahnesi",
    summary:
      "İletişim, iş birlikleri ve yeni başlangıçlar üzerine hatalardan öğrenilenleri sahneye taşıyan akşam.",
    participants: "45+ katılımcı",
    tags: ["İstinyeArt", "İletişim", "İş birliği"],
    accent: "from-[#5f2a4f] via-[#8b2c5c] to-[#e3a3bf]",
    image: "/community/27.jpg",
    imagePosition: "center 48%",
  },
  {
    id: "8-mart",
    dateIso: "2026-03-13",
    date: "13 Mart 2026",
    year: "2026",
    venue: "İstinyeArt İzmir",
    title: "notwork · Mart buluşması",
    summary:
      "Farklı hayat deneyimlerinden gelen cesaret, kırılma noktaları ve yeniden başlama hikâyeleri.",
    participants: "55+ katılımcı",
    tags: ["İstinyeArt", "Deneyim", "Topluluk"],
    accent: "from-[#7f1d1d] via-[#b23b3b] to-[#f3a46b]",
    image: "/community/13.jpg",
    imagePosition: "center 46%",
  },
  {
    id: "10-subat",
    dateIso: "2026-02-10",
    date: "10 Şubat 2026",
    year: "2026",
    venue: "İstinyeArt İzmir",
    title: "notwork · Şubat gecesi",
    summary:
      "Yanlış kararlar, yarım kalan işler ve onları dönüştüren derslerin konuşulduğu kış buluşması.",
    participants: "45+ katılımcı",
    tags: ["İstinyeArt", "Yeni başlangıç", "Dersler"],
    accent: "from-[#1e3a8a] via-[#2563eb] to-[#93c5fd]",
    image: "/community/23.jpg",
    imagePosition: "center 40%",
  },
  {
    id: "16-ocak",
    dateIso: "2026-01-16",
    date: "16 Ocak 2026",
    year: "2026",
    venue: "İstinyeArt İzmir",
    title: "notwork · Ocak buluşması",
    summary:
      "Planların tutmadığı, yolların değiştiği ve buna rağmen yeni kapıların açıldığı hikâyeler.",
    participants: "40+ katılımcı",
    tags: ["İstinyeArt", "Plan", "Dönüşüm"],
    accent: "from-[#134e4a] via-[#0f766e] to-[#99f6e4]",
    image: "/community/20.jpg",
    imagePosition: "center 42%",
  },
  {
    id: "8-aralik",
    dateIso: "2025-12-04",
    date: "4 Aralık 2025",
    year: "2025",
    venue: "İstinyeArt İzmir",
    title: "notwork · Aralık başlangıcı",
    summary:
      "notwork ruhunu taşıyan ilk buluşmalardan biri; başarısızlık hikâyeleriyle tanışmayı kolaylaştıran sıcak akşam.",
    participants: "35+ katılımcı",
    tags: ["İstinyeArt", "Başlangıç", "Tanışma"],
    accent: "from-[#3f2d1f] via-[#8a5a32] to-[#f2c078]",
    image: "/community/8.jpg",
    imagePosition: "center 40%",
  },
];


export const germanCatalog: EventCatalogItem[] = [{id:munichEvent.id,dateIso:munichEvent.dateIso,date:"12 Aralık 2026 · 17.00",year:"2026",venue:"Kulturhaus Milbertshofen · Münih",title:"notwork sahne",summary:"Üç gerçek hikâye, interaktif Wordcloud ve notwork Match. Etkinlik Türkçe.",participants:"9,90 € / 13,90 €",tags:["Münih","Networking","Wordcloud"],href:munichEvent.path,image:munichEvent.image,accent:"from-[#071416] via-[#6b304e] to-[#d8c6ff]"}];

export const englishCatalog: EventCatalogItem[] = [
  { ...catalogEvents.find(event => event.id === "22-kasim-2026")!, date: "22 November 2026", title: "notwork Stage", summary: "Stories of failure, an interactive word cloud and networking with notwork Match.", participants: "109 attendees", href: "/en/22-november" },
  { ...catalogEvents.find(event => event.id === "19-aralik-2026")!, date: "19 December 2026 · 20:30", title: "notwork fast", summary: "Fast networking with Match and Five at Sosyal Sahne, İzmir.", href: "/19-aralik" },
  ...catalogEvents.filter((event) => englishArchive[event.id]).map((event) => ({
    ...event,
    date: englishArchive[event.id].date,
    title: englishArchive[event.id].title,
    summary: englishArchive[event.id].text,
    participants: event.participants.replace("katılımcı", "attendees").replace("Sınırlı kontenjan", "Limited capacity"),
    href: `/en/archive/${event.id}`,
  })),
];

// Older nights have no page of their own; they open in the shared archive page.
const withArchivePage = (event: EventCatalogItem) => ({
  ...event,
  href: event.href ?? `/gecmis/${event.id}`,
});

const cityOf = (event: { venue: string }) =>
  /Ankara/.test(event.venue) ? "Ankara" : /Münih|München|Munich/.test(event.venue) ? "Münih" : "İzmir";

/** Past nights of these cities, newest first. */
export const pastNights = (cities: string[]) =>
  [...germanCatalog, ...catalogEvents]
    .filter((event) => !isUpcoming(event.dateIso) && cities.includes(cityOf(event)))
    .map(withArchivePage)
    .sort((a, b) => b.dateIso.localeCompare(a.dateIso));

/** What happened on the past night at this address. */
export const nightSummary = (path: string) =>
  [...germanCatalog, ...catalogEvents].find((event) => event.href === path)?.summary;

// A different photo per archive card; the catalogue repeats a few.
export const archivePhotos: Record<string, string> = {
  "11-ekim-2026": "/community/24.jpg",
  "17-eylul-2026": "/events/17-eylul/alsancak-kosk-poster.jpg",
  "22-kasim-2026": "/community/14.jpg",
  "22-mayis": "/community/21.jpg",
  "8-mart": "/community/19.jpg",
  "8-aralik": "/community/4.jpg",
};

const pageCopy = {
  tr: { title: "etkinlikler", all: "Tümü", upcoming: "Yaklaşan", past: "Geçmiş", filter: "Şehre göre filtrele", none: "Bu şehirde duyurulmuş bir tarih yok.", follow: "Yeni tarihleri Instagram'da gör", every: "Hepsini göster" },
  en: { title: "events", all: "All", upcoming: "Upcoming", past: "Past", filter: "Filter by city", none: "No date announced in this city yet.", follow: "See new dates on Instagram", every: "Show all" },
  de: { title: "events", all: "Alle", upcoming: "Demnächst", past: "Vergangen", filter: "Nach Stadt filtern", none: "In dieser Stadt ist noch kein Termin angekündigt.", follow: "Neue Termine auf Instagram", every: "Alle anzeigen" },
} as const;

export function EventsCatalogPage({ german = false, english = false, country }: { german?: boolean; english?: boolean; country?: "DE" } = {}) {
  const language: Language = english ? "en" : german ? "de" : "tr";
  const t = pageCopy[language];
  const [city, setCity] = useState<string | null>(country === "DE" ? "Münih" : null);
  const [everyNight, setEveryNight] = useState(false);
  const munich = germanCatalog.map((event) => ({
    ...event,
    href: english ? "/de/en/12-december" : event.href,
    title: "notwork sahne",
    date: english ? "12 December 2026" : event.date,
  }));
  const archive = [...munich, ...(english ? englishCatalog : catalogEvents.map(withArchivePage))]
    .filter((event) => !isUpcoming(event.dateIso))
    .sort((a, b) => b.dateIso.localeCompare(a.dateIso));
  const upcoming = splitSiteEvents().upcoming;
  const cities = [...new Set([...upcoming.map((event) => event.city), ...archive.map(cityOf)])];
  const nextEvents = upcoming.filter((event) => !city || event.city === city);
  const pastEvents = archive.filter((event) => !city || cityOf(event) === city);

  return (
    <div className="min-h-screen">
      <SiteNav german={german} />
      <main className="home ev">
        <section className="ev-top">
          <div className="ev-in">
            <div className="ev-head">
              <h1>{t.title}</h1>
              <CityFilter
                cities={cities}
                city={city}
                onCity={setCity}
                label={t.filter}
                all={t.all}
              />
            </div>
            <h2 className="sr-only">{t.upcoming}</h2>
            {nextEvents.length > 0 ? (
              <ul key={city} className="ag-next" data-count={nextEvents.length}>
                {nextEvents.map((event) => (
                  <UpcomingCard key={event.id} event={event} language={language} />
                ))}
              </ul>
            ) : (
              <p className="ev-none">
                {t.none}{" "}
                <a href="https://www.instagram.com/notwork.ntw/" target="_blank" rel="noopener noreferrer">
                  {t.follow}
                </a>
              </p>
            )}
          </div>
        </section>
        {pastEvents.length > 0 && (
          <section className="ev-past ev-in" data-every={everyNight}>
            <h2>
              <RevealText text={t.past} effect="brush" /> <span>{pastEvents.length}</span>
            </h2>
            <ul>
              {(everyNight ? pastEvents : pastEvents.slice(0, 14)).map((event) => (
                <li key={event.id}>
                  <ArchiveCard event={event} />
                </li>
              ))}
            </ul>
            {!everyNight && pastEvents.length > 6 && (
              <button
                type="button"
                className="ev-more"
                data-hidden={pastEvents.length > 14 ? "all" : "phone"}
                onClick={() => setEveryNight(true)}
              >
                {t.every} ({pastEvents.length})
              </button>
            )}
          </section>
        )}
        {language === "tr" && <CardInvite />}
      </main>
      <SiteFooter german={german} />
    </div>
  );
}

export function ArchiveCard({ event }: { event: EventCatalogItem }) {
  const [day, month, year] = event.date.split(" ");
  const body = (
    <>
      <img src={archivePhotos[event.id] ?? event.image} alt="" loading="lazy" width={1080} height={1350} {...photoSizes(archivePhotos[event.id] ?? event.image, "(min-width: 640px) 320px, 50vw")} />
      <time dateTime={event.dateIso}>
        <b>{day}</b> {month} {year ?? event.year}
      </time>
      <h3>{event.title.replace("notwork · ", "")}</h3>
      <p>{event.venue.replace(" | ", ", ").replace(" · ", ", ")}</p>
    </>
  );
  return event.href ? (
    <Link to={event.href} className="ev-card">
      {body}
    </Link>
  ) : (
    <div className="ev-card">{body}</div>
  );
}
