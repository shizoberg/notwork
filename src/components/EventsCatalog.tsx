import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { isUpcoming, splitSiteEvents } from "@/lib/site-events";
import { CityFilter } from "@/components/CityFilter";
import { CardInvite } from "@/components/NightCard";
import { UpcomingCard, type Language } from "@/components/HomeAgenda";
import { RevealText } from "@/components/HomeMotion";
import { archivePhotos, catalogEvents, cityOf, englishCatalog, germanCatalog, withArchivePage, type EventCatalogItem } from "@/lib/event-catalog";
import { photoSizes } from "@/lib/photo";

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
