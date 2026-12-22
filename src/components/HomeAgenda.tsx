import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Instagram } from "lucide-react";
import { useState } from "react";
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

/** Compact agenda: one short row per event, so several events fit on a phone screen at once. */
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
  const next = upcoming.filter(inCity);
  const recent = past.filter(inCity).slice(0, Math.max(3, 5 - next.length));

  return (
    <div className="home-agenda">
      {cities.length > 1 && (
        <div className="home-agenda-cities" role="group" aria-label={t.filter}>
          {[null, ...cities].map((name) => (
            <button
              key={name ?? "all"}
              type="button"
              aria-pressed={city === name}
              onClick={() => setCity(name)}
            >
              {name ?? t.all}
            </button>
          ))}
        </div>
      )}
      <h2>{t.upcoming}</h2>
      {next.length > 0 ? (
        <ul>
          {next.map((event) => (
            <UpcomingCard key={event.id} event={event} language={language} />
          ))}
        </ul>
      ) : (
        <a
          className="home-agenda-soon"
          href="https://www.instagram.com/notwork.ntw/"
          target="_blank"
          rel="noopener noreferrer"
          data-analytics="click"
          data-analytics-label="Yeni tarihler Instagram"
        >
          <Instagram size={20} aria-hidden="true" />
          <span>
            <strong>{t.soon}</strong>
            <small>{t.soonNote}</small>
          </span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      )}
      {recent.length > 0 && (
        <>
          <h2>{t.past}</h2>
          <ul>
            {recent.map((event) => (
              <AgendaRow key={event.id} event={event} language={language} />
            ))}
          </ul>
        </>
      )}
      <Link to={t.events} className="home-agenda-all">
        {t.every} <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}

function AgendaRow({ event, language }: { event: SiteEvent; language: Language }) {
  const date = new Date(`${event.dateIso}T12:00:00Z`);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(copy[language].locale, { timeZone: "UTC", ...options }).format(date);
  const body = (
    <>
      <time dateTime={event.dateIso}>
        <b>{part({ day: "numeric" })}</b>
        <span>{part({ month: "short" })}</span>
      </time>
      <img src={event.image} alt="" loading="lazy" width={48} height={48} />
      <span className="home-agenda-text">
        <strong>{event.title}</strong>
        <small>{[event.city, event.venue, event.time].filter(Boolean).join(" · ")}</small>
      </span>
      {event.href && <ArrowUpRight size={18} aria-hidden="true" />}
    </>
  );
  const className = "home-agenda-row";
  return (
    <li>
      {event.href ? (
        <Link
          to={event.href}
          className={className}
          data-analytics="click"
          data-analytics-label={`${event.dateIso} ${event.title}`}
        >
          {body}
        </Link>
      ) : (
        <div className={className}>{body}</div>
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
      <img src={event.image} alt="" width={1080} height={1350} />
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
            {event.price && <span className="next-card-price">{[t.from(event.price), event.perk].filter(Boolean).join(", ")}</span>}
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
