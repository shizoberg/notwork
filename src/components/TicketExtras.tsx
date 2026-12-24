import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { COOKIE_CONSENT_CHANGED_EVENT, getCookieConsent } from "@/lib/cookie-consent";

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

/** Slides in once the visitor had a moment to look, and stays away after it is closed.
    Says nothing about price or stock. */
export function EarlyCard({ date, startsAt }: { date: string; startsAt: string }) {
  const [open, setOpen] = useState(false);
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
  if (!open) return null;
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
      <h2>erken davran</h2>
      <p>{date} biletleri satışta. Biletini şimdiden al, yerin hazır olsun.</p>
      <button
        type="button"
        className="ep-early-go"
        data-analytics-label={`${date} erken davran kartı`}
        onClick={() => {
          close();
          document.getElementById("biletler")?.scrollIntoView();
        }}
      >
        Biletimi seç
      </button>
    </aside>
  );
}
