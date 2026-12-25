import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { UpcomingCard } from "@/components/HomeAgenda";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { shortDay } from "@/lib/night-card";
import { splitSiteEvents } from "@/lib/site-events";
import { wrapped, wrappedNights } from "@/lib/wrapped-2026";

/** The Wrapped tab: opens the year's story, shows the nights, then leads on to the next tickets. */
export function WrappedPage() {
  const next = splitSiteEvents().upcoming.slice(0, 3);
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home wp">
        <section className="wp-top">
          <i aria-hidden="true" />
          <div className="ev-in">
            <h1>
              <span>notwork</span> <span>wrapped</span> <span>2026</span>
            </h1>
            <p>Bu yıl neler oldu, sen hangi gecelere geldin?</p>
            <Link
              to="/wrapped"
              search={{ izle: true }}
              className="wr-go"
              data-analytics-label="Wrapped: 2026 özetini görüntüle"
            >
              <Play size={20} fill="currentColor" aria-hidden="true" /> 2026 özetini görüntüle
            </Link>
          </div>
        </section>
        <section className="wp-nights">
          <div className="ev-in">
            <h2>2026&apos;da bu gecelerde buluştuk</h2>
            <ol tabIndex={0} aria-label="2026 geceleri">
              {wrappedNights.map((night) => {
                const [day, month] = shortDay(night.dateIso).split(" ");
                const fullest = night.id === wrapped.fullest.id;
                return (
                  <li key={night.id} data-fullest={fullest || undefined}>
                    <img src={night.photo} alt="" loading="lazy" />
                    <div>
                      <time dateTime={night.dateIso}>
                        <b>{day}</b> {month}
                      </time>
                      <span>{night.city === "İzmir" ? night.venue : night.city}</span>
                      {fullest && <small>Yılın en kalabalık gecesi</small>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
        {next.length > 0 && (
          <section className="wp-next">
            <div className="ev-in">
              <h2>2027 başlıyor</h2>
              <ul
                className="ag-next"
                data-count={next.length}
                tabIndex={0}
                aria-label="Yaklaşan etkinlikler"
              >
                {next.map((event) => (
                  <UpcomingCard key={event.id} event={event} language="tr" />
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
