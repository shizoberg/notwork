import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import {
  COOKIE_CONSENT_CHANGED_EVENT,
  COOKIE_CONSENT_OPEN_EVENT,
  getCookieConsent,
  setCookieConsent,
  type CookieConsentStatus,
} from "@/lib/cookie-consent";

export function CookieConsent({ german = false, english = false }: { german?: boolean; english?: boolean }) {
  const [status, setStatus] = useState<CookieConsentStatus | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const initialStatus = getCookieConsent();
    setStatus(initialStatus);
    setIsOpen(initialStatus === null);

    const onChanged = () => {
      setStatus(getCookieConsent());
      setIsOpen(false);
    };
    const onOpen = () => setIsOpen(true);

    window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, onChanged);
    window.addEventListener(COOKIE_CONSENT_OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener(COOKIE_CONSENT_CHANGED_EVENT, onChanged);
      window.removeEventListener(COOKIE_CONSENT_OPEN_EVENT, onOpen);
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-5xl rounded-[1.75rem] border border-border bg-card/95 p-4 text-foreground shadow-[0_24px_80px_-32px_rgba(12,35,45,0.45)] backdrop-blur sm:bottom-5 sm:p-5">
      <div className="grid gap-3 sm:gap-4 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <div className="hidden items-center gap-2 rounded-full bg-primary/15 sm:inline-flex px-3 py-1 text-xs font-semibold text-primary-deep">
            <span className="h-2 w-2 rounded-full bg-primary" />
            {english ? "Privacy and cookies" : german ? "Datenschutz und Cookies" : "KVKK ve çerez tercihleri"}
          </div>
          <h2 className="text-base font-black tracking-tight sm:mt-3 sm:text-xl">
            {english ? "We use cookies to improve the website." : german
              ? "Wir verwenden Cookies, um die Website zu verbessern."
              : "Deneyimi iyileştirmek için çerez kullanıyoruz."}
          </h2>
          <p className="mt-1.5 max-w-3xl text-[13px] leading-snug text-muted-foreground sm:mt-2 sm:text-sm sm:leading-relaxed">
            {english ? "Essential cookies keep the website working. With your permission, we also use analytics and marketing cookies. You can change your preferences in the footer." : german
              ? "Notwendige Cookies ermöglichen den Betrieb der Website. Mit deiner Zustimmung nutzen wir außerdem Analyse- und Marketing-Cookies. Du kannst deine Auswahl jederzeit unten auf der Seite ändern."
              : "Zorunlu çerezler siteyi çalıştırır. Onay verirseniz analiz ve pazarlama çerezleriyle ziyaret, buton tıklaması ve etkinlik ilgisi gibi verileri ölçeriz. Tercihinizi her zaman footer’dan değiştirebilirsiniz."}
          </p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-primary-deep">
            <Link to={english ? "/en/cookies" : german ? "/de/cookies" : "/cerez-politikasi"} className="hover:underline">
              {english ? "Cookie policy" : german ? "Cookie-Richtlinie" : "Çerez Politikası"}
            </Link>
            <Link to={english ? "/en/privacy" : german ? "/de/datenschutz" : "/kvkk"} className="hover:underline">
              {english ? "Privacy notice" : german ? "Datenschutzhinweise" : "KVKK Aydınlatma Metni"}
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row md:flex-col">
          <button
            type="button"
            onClick={() => setCookieConsent("accepted")}
            className="rounded-full bg-primary px-5 py-3 text-sm font-black text-primary-foreground transition hover:opacity-90"
          >
            {english ? "Accept all" : german ? "Alle akzeptieren" : "Kabul et"}
          </button>
          <button
            type="button"
            onClick={() => setCookieConsent("necessary")}
            className="rounded-full border border-border bg-background px-5 py-3 text-sm font-bold text-foreground transition hover:bg-muted"
          >
            {english ? "Essential cookies only" : german ? "Nur notwendige Cookies" : "Sadece zorunlu"}
          </button>
        </div>
      </div>
      {status ? (
        <p className="mt-3 text-[11px] text-muted-foreground">
          {english ? (status === "accepted" ? "All cookies accepted" : "Essential cookies only") : german
            ? status === "accepted"
              ? "Alle Cookies akzeptiert"
              : "Nur notwendige Cookies"
            : status === "accepted"
              ? "Tüm çerezler kabul edildi"
              : "Sadece zorunlu"}
        </p>
      ) : null}
    </div>
  );
}
