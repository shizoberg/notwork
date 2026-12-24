import { useState } from "react";
import { TicketButton, type EventProductConfig } from "@/components/EventProductPage";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { formatLira } from "@/lib/biletimgo-tickets";

/** The ticket page with as little text as a buyer needs: what, when, where, price, no refunds.
    Everything else waits behind a tap instead of being left out. */
export function ShortTicketPage({ config, lead }: { config: EventProductConfig; lead: string }) {
  const [choice, setChoice] = useState(config.tickets[0].id);
  const selected = config.tickets.find((option) => option.id === choice) ?? config.tickets[0];
  const photo = config.gallery[0];
  return (
    <div className="sp">
      <SiteNav />
      <main className="sp-in">
        <div className="sp-photo">
          <img src={photo.src} alt={photo.alt} />
          <h1>{config.imageTitle}</h1>
        </div>
        <div>
          <p className="sp-lead">{lead}</p>
          <p className="sp-when">
            {config.date.replace(/ \d{4}$/, "")} {config.day}, {config.time.split("–")[0]}
            <br />
            <a href={config.venueUrl} target="_blank" rel="noreferrer">
              {config.venue}, {config.city}
            </a>
          </p>
          <div className="sp-tickets" id="biletler" role="group" aria-label="Biletini seç">
            {config.tickets.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={option.id === choice}
                data-analytics-label={`${config.date} sade seçim · ${option.name}`}
                onClick={() => setChoice(option.id)}
              >
                <span>
                  {option.name}
                  {option.badge && <small>{option.badge}</small>}
                </span>
                <span className="price">
                  {option.regularPrice && <s>{formatLira(option.regularPrice)}</s>}{" "}
                  {formatLira(option.price)}
                </span>
              </button>
            ))}
          </div>
          <TicketButton config={config} selectedOption={selected} onTicketRedirect={() => {}} />
          <p className="sp-terms">
            {config.ticketPerk && `${config.ticketPerk}. `}
            18+, iptal ve iade yok.
          </p>
        </div>
        <div className="sp-more">
          {config.night && (
            <details>
              <summary>O akşam ne olacak?</summary>
              {config.night.map(({ title, text }) => (
                <p key={title}>{text}</p>
              ))}
            </details>
          )}
          <details>
            <summary>Tek gelirsem?</summary>
            <p>Hiç dert etme. Match seni grubunla eşleştirir, ilk sohbet sorusu da bizden.</p>
          </details>
          <details>
            <summary>Biletim nasıl gelir?</summary>
            <p>
              Ödemeyi biletimGO’da yaparsın, biletin SMS ve e-posta ile gelir.{" "}
              <a href={config.ticketUrl} target="_blank" rel="noopener noreferrer">
                Etkinlik kuralları
              </a>
            </p>
          </details>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
