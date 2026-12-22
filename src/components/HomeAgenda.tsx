import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Instagram } from "lucide-react";
import { useState } from "react";
import { splitSiteEvents, type SiteEvent } from "@/lib/site-events";

type Language = "tr" | "en" | "de";
const copy = {
  tr: {
    locale: "tr-TR",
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
            <AgendaRow key={event.id} event={event} language={language} upcoming />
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

function AgendaRow({
  event,
  language,
  upcoming = false,
}: {
  event: SiteEvent;
  language: Language;
  upcoming?: boolean;
}) {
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
  const className = `home-agenda-row${upcoming ? " is-upcoming" : ""}`;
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
