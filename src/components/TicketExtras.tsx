import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { COOKIE_CONSENT_CHANGED_EVENT, getCookieConsent } from "@/lib/privacy-choice";

const units = [
  ["gün", 86_400, Infinity],
  ["sa", 3600, 24],
  ["dk", 60, 60],
  ["sn", 1, 60],
] as const;

/** One line with the real time left until the doors open. Gone once the event starts. */
export function EventCountdown({ startsAt }: { startsAt: string }) {
  // Counted in the browser only, so the server and the page agree on first paint.
  const [now, setNow] = useState<number>();
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = now === undefined ? undefined : Math.floor((Date.parse(startsAt) - now) / 1000);
  if (left !== undefined && left <= 0) return null;
  return (
    <p className="ep-count" role="timer" aria-label="Etkinliğe kalan süre">
      <b>Etkinliğe kalan süre</b>
      {units.map(([label, size, wrap]) => {
        const value =
          left === undefined ? "--" : String(Math.floor(left / size) % wrap).padStart(2, "0");
        return (
          <span key={label}>
            <i key={value}>{value}</i>
            {label}
          </span>
        );
      })}
    </p>
  );
}

/** A beer glass and a coffee cup, drawn as flat shapes in the brand colours. */
export function DrinkIcons() {
  return (
    <span className="ep-drinks" aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <path d="M31 20h5a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-5" className="line" />
        <path d="M12 17h20v19a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#f2b632" />
        <path d="M18 24v10M26 24v10" className="line" stroke="#fff6dc" />
        <path
          d="M13 20a5 5 0 0 1-1-9.9 6 6 0 0 1 10-2.5 6 6 0 0 1 9.5 3A4.8 4.8 0 0 1 31 20z"
          fill="#fff"
        />
      </svg>
      <svg viewBox="0 0 48 48">
        <path d="M32 23h3a5 5 0 0 1 0 10h-4" className="line" />
        <path d="M10 20h23v10a9 9 0 0 1-9 9h-5a9 9 0 0 1-9-9z" fill="#fff" />
        <path d="M10 20h23v4H10z" fill="#7a4a2b" />
        <path d="M17 15c-2-2.5 2-4 0-7M25 15c-2-2.5 2-4 0-7" className="line" />
      </svg>
    </span>
  );
}

/** Slides in once the visitor had a moment to look, and stays away after it is closed.
    It never covers the tickets: as soon as they are on screen the reminder is not needed.
    Shows the real days left; prices do not change, so it never mentions an early price. */
export function EarlyCard({
  date,
  startsAt,
  offer,
}: {
  date: string;
  startsAt: string;
  /** The real discount on the ticket for two, e.g. "200 TL indirimli". */
  offer?: string;
}) {
  const [open, setOpen] = useState(false);
  const [ticketsSeen, setTicketsSeen] = useState(false);
  const key = `notwork-early-card-${startsAt.slice(0, 10)}`;
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const wait = () => {
      clearTimeout(timer);
      // The cookie question comes first.
      if (!getCookieConsent() || Date.now() >= Date.parse(startsAt)) return;
      try {
        if (window.sessionStorage.getItem(key)) return;
      } catch {
        return;
      }
      timer = setTimeout(() => setOpen(true), 2500);
    };
    wait();
    window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, wait);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(COOKIE_CONSENT_CHANGED_EVENT, wait);
    };
  }, [key, startsAt]);
  useEffect(() => {
    const tickets = document.getElementById("biletler");
    if (!tickets) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setTicketsSeen(true);
      observer.disconnect();
    });
    observer.observe(tickets);
    return () => observer.disconnect();
  }, []);
  if (!open || ticketsSeen) return null;
  const days = Math.floor((Date.parse(startsAt) - Date.now()) / 86_400_000);
  const close = () => {
    setOpen(false);
    try {
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Without storage the card may show again on the next page load.
    }
  };
  return (
    <aside className="ep-early" aria-label="Erken bilet">
      <button type="button" className="np-close" aria-label="Kapat" onClick={close}>
        <X size={22} aria-hidden="true" />
      </button>
      <div className="ep-early-top">
        <h2>biletler bitmeden yerini al</h2>
        {days > 0 && (
          <p className="ep-early-days">
            <b>{days}</b> gün kaldı
          </p>
        )}
      </div>
      <p>
        {date} için yerimiz sınırlı, erken davran.
        {offer && <b className="ep-early-offer">İki kişilik bilet {offer}.</b>}
      </p>
      <button
        type="button"
        className="ep-early-go"
        data-analytics-label={`${date} erken davran kartı`}
        onClick={() => {
          close();
          document.getElementById("biletler")?.scrollIntoView();
        }}
      >
        Biletimi şimdi al
      </button>
    </aside>
  );
}
