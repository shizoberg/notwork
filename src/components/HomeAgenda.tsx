import { photoSizes } from "@/lib/photo";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Instagram } from "lucide-react";
import { useState } from "react";
import { CityFilter } from "@/components/CityFilter";
import { splitSiteEvents, todayInTurkey, type SiteEvent } from "@/lib/site-events";

export type Language = "tr" | "en" | "de";
const copy = {
  tr: {
    locale: "tr-TR",
    from: (price: string) => `${price}'den`,
    today: "Bugün",
    days: (n: number) => `${n} gün kaldı`,
    upcoming: "Yaklaşan",
    past: "Son buluşmalar",
    all: "Tümü",
    soon: "Yeni tarihler yakında",
    soonNote: "İlk Instagram'da duyuruyoruz",
    every: "Tüm etkinlikler",
    events: "/etkinlikler",
    filter: "Şehre göre filtrele",
  },
  en: {
    locale: "en-GB",
    from: (price: string) => `from ${price}`,
    today: "Today",
    days: (n: number) => (n === 1 ? "1 day to go" : `${n} days to go`),
    upcoming: "Upcoming",
    past: "Recent meetups",
    all: "All",
    soon: "New dates coming soon",
    soonNote: "Announced on Instagram first",
    every: "All events",
    events: "/en/events",
    filter: "Filter by city",
  },
  de: {
    locale: "de-DE",
    from: (price: string) => `ab ${price}`,
    today: "Heute",
    days: (n: number) => (n === 1 ? "Noch 1 Tag" : `Noch ${n} Tage`),
    upcoming: "Demnächst",
    past: "Letzte Treffen",
    all: "Alle",
    soon: "Neue Termine folgen",
    soonNote: "Zuerst auf Instagram",
    every: "Alle Events",
    events: "/de/events",
    filter: "Nach Stadt filtern",
  },
} as const;

/** Everything on one screen: city filter, the next tickets side by side, then a strip of past nights. */
export function HomeAgenda({
  language,
  initialCity = null,
}: {
  language: Language;
  initialCity?: string | null;
}) {
  const t = copy[language];
  const { upcoming, past } = splitSiteEvents();
  const [city, setCity] = useState<string | null>(initialCity);
  const cities = [...new Set([...upcoming, ...past].map((event) => event.city))];
  const inCity = (event: SiteEvent) => !city || event.city === city;
  const next = upcoming.filter(inCity).slice(0, 3);
  const recent = past.filter(inCity).slice(0, 5);

  return (
    <div className="ag">
      {cities.length > 1 && (
        <CityFilter cities={cities} city={city} onCity={setCity} label={t.filter} all={t.all} />
      )}
      <h2 className="sr-only">{t.upcoming}</h2>
      {next.length > 0 ? (
        <ul
          key={city}
          className="ag-next"
          data-count={next.length}
          tabIndex={0}
          aria-label={t.upcoming}
        >
          {next.map((event) => (
            <UpcomingCard key={event.id} event={event} language={language} />
          ))}
        </ul>
      ) : (
        <a
          className="ag-soon"
          href="https://www.instagram.com/notwork.ntw/"
          target="_blank"
          rel="noopener noreferrer"
          data-analytics="click"
          data-analytics-label="Yeni tarihler Instagram"
        >
          <Instagram size={34} aria-hidden="true" />
          <span>
            <strong>{t.soon}</strong>
            {t.soonNote}
          </span>
          <ArrowUpRight size={24} aria-hidden="true" />
        </a>
      )}
      {recent.length > 0 && (
        <div className="ag-past">
          <h2>{t.past}</h2>
          <ul key={city} tabIndex={0} aria-label={t.past}>
            {recent.map((event) => (
              <PastNight key={event.id} event={event} language={language} />
            ))}
            <li className="ag-all">
              <Link to={t.events}>
                {t.every} <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}

function PastNight({ event, language }: { event: SiteEvent; language: Language }) {
  const date = new Intl.DateTimeFormat(copy[language].locale, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  }).format(new Date(`${event.dateIso}T12:00:00Z`));
  const body = (
    <>
      <img src={event.image} {...photoSizes(event.image, "52px")} alt="" loading="lazy" width={52} height={52} />
      <span>
        <strong>{event.title}</strong>
        <time dateTime={event.dateIso}>
          {date}, {event.city}
        </time>
      </span>
    </>
  );
  return (
    <li>
      {event.href ? (
        <Link
          to={event.href}
          data-analytics="click"
          data-analytics-label={`${event.dateIso} ${event.title}`}
        >
          {body}
        </Link>
      ) : (
        <div>{body}</div>
      )}
    </li>
  );
}

const DAY = 86_400_000;
export function UpcomingCard({ event, language }: { event: SiteEvent; language: Language }) {
  const t = copy[language];
  const date = new Date(`${event.dateIso}T12:00:00Z`);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(t.locale, { timeZone: "UTC", ...options }).format(date);
  const days = Math.round((Date.parse(event.dateIso) - Date.parse(todayInTurkey())) / DAY);
  const body = (
    <>
      <img
        src={event.image}
        {...photoSizes(event.image, "(min-width: 768px) 400px, 90vw")}
        alt=""
        loading="lazy"
        width={1080}
        height={1350}
      />
      <span className="next-card-info">
        <time dateTime={event.dateIso}>
          <b>{part({ day: "numeric" })}</b>
          <span>
            {part({ month: "long" })}
            <small>{part({ weekday: "long" })}</small>
          </span>
        </time>
        <strong>{event.title}</strong>
        <span className="next-card-place">{[event.city, event.venue].join(" · ")}</span>
        <span className="next-card-foot">
          <span>
            {days === 0 ? t.today : t.days(days)}
            {event.price && (
              <span className="next-card-price">
                {[t.from(event.price), event.perk].filter(Boolean).join(", ")}
              </span>
            )}
          </span>
          {event.href && <ArrowUpRight size={20} aria-hidden="true" />}
        </span>
      </span>
    </>
  );
  return (
    <li>
      {event.href ? (
        <Link
          to={event.href}
          className="next-card"
          data-analytics="click"
          data-analytics-label={`${event.dateIso} ${event.title}`}
        >
          {body}
        </Link>
      ) : (
        <div className="next-card">{body}</div>
      )}
    </li>
  );
}
