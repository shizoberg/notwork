import { Link } from "@tanstack/react-router";
import { Instagram, MessageCircle, ArrowRight } from "lucide-react";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { PastEventPhotos, PastEventVideos } from "@/components/PastEventMedia";
import { statRows, type EventStats } from "@/lib/event-stats";

export function PastEventPage({
  eventId,
  title,
  date,
  venue,
  summary,
  stats,
  whatsappUrl = "https://chat.whatsapp.com/G096ufx4BgxLbqPfTnF0EE",
  german = false,
  english = false,
}: {
  /** The night in event-catalog; its photos and recordings are looked up with it. */
  eventId: string;
  title: string;
  date: string;
  venue: string;
  /** What happened that night, in one or two sentences. */
  summary?: string;
  stats?: EventStats;
  whatsappUrl?: string;
  german?: boolean;
  english?: boolean;
}) {
  const language = english ? "en" : german ? "de" : "tr";
  const numbers = stats && statRows(stats, language);
  return (
    <div className="min-h-screen bg-background">
      <SiteNav german={german} />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary-deep">
          {english ? "Past event" : german ? "Vergangenes Event" : "Geçmiş etkinlik"}
        </p>
        <h1 className="mt-3 font-brand text-5xl sm:text-7xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {date} · {venue}
        </p>
        {summary && <p className="mt-5 max-w-xl text-lg">{summary}</p>}
        <p className="mt-5 max-w-xl text-muted-foreground">
          {english
            ? "Keep in touch and follow us for upcoming meetups and community news."
            : german
              ? "Die Kontakte bleiben. Folge uns für neue Treffen und Nachrichten aus der Community."
              : "Etkinlik bitti, bağlantılar devam ediyor. Yeni buluşmalar ve topluluktan haberler için bizi takip et."}
        </p>
        <div className="my-6 flex flex-wrap gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background"
          >
            <MessageCircle size={18} />
            {english
              ? "Join the WhatsApp group"
              : german
                ? "WhatsApp-Gruppe beitreten"
                : "WhatsApp topluluğuna katıl"}
          </a>
          <a
            href="https://www.instagram.com/notwork.ntw/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-primary/40 px-5 py-3 text-sm font-semibold"
          >
            <Instagram size={18} />
            {english
              ? "Follow on Instagram"
              : german
                ? "Auf Instagram folgen"
                : "Instagram’da takip et"}
          </a>
          <Link
            to={english ? "/en/events" : german ? "/de/events" : "/etkinlikler"}
            className="inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold"
          >
            {english ? "Upcoming events" : german ? "Kommende Events" : "Yeni etkinlikler"}{" "}
            <ArrowRight size={16} />
          </Link>
        </div>
        {numbers && (
          <section className="pe-stats" aria-labelledby="pe-stats-title">
            <h2 id="pe-stats-title">{numbers.heading}</h2>
            <dl>
              {numbers.rows.map(([value, label]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        <PastEventVideos eventId={eventId} language={language} />
        <PastEventPhotos eventId={eventId} language={language} />
        <div className="mt-8 rounded-3xl bg-primary/10 p-6 text-center">
          <p className="mb-4 font-semibold">
            {english
              ? "See you at the next meetup."
              : german
                ? "Bis zum nächsten Treffen."
                : "Bir sonraki buluşmada görüşelim."}
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="text-primary-deep underline underline-offset-4"
          >
            {english
              ? "Get updates on WhatsApp"
              : german
                ? "Neuigkeiten auf WhatsApp"
                : "WhatsApp grubundan haberdar ol"}
          </a>
        </div>
      </main>
      <SiteFooter german={german} />
    </div>
  );
}
