import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import {
  COOKIE_CONSENT_CHANGED_EVENT,
  COOKIE_CONSENT_OPEN_EVENT,
  getCookieConsent,
  setCookieConsent,
  type CookieConsentStatus,
} from "@/lib/cookie-consent";

export function CookieConsent({
  german = false,
  english = false,
}: {
  german?: boolean;
  english?: boolean;
}) {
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

  const text = english ? copy.en : german ? copy.de : copy.tr;
  return (
    <section className="cc" aria-label={text.title}>
      <div>
        <h2>{text.title}</h2>
        <p>
          {text.body} <Link to={text.cookies[0]}>{text.cookies[1]}</Link>,{" "}
          <Link to={text.privacy[0]}>{text.privacy[1]}</Link>
        </p>
        {status && <p>{status === "accepted" ? text.now[0] : text.now[1]}</p>}
      </div>
      <div className="cc-actions">
        <button type="button" onClick={() => setCookieConsent("necessary")}>
          {text.necessary}
        </button>
        <button type="button" onClick={() => setCookieConsent("accepted")}>
          {text.accept}
        </button>
      </div>
    </section>
  );
}

const copy = {
  tr: {
    title: "çerez alır mısın?",
    body: "Zorunlu çerezler siteyi çalıştırır. İzin verirsen ziyaretleri, tıklamaları ve etkinlik ilgisini ölçmek için analiz ve pazarlama çerezleri de kullanırız. Seçimini sayfanın altından değiştirebilirsin.",
    cookies: ["/cerez-politikasi", "Çerez politikası"],
    privacy: ["/kvkk", "KVKK metni"],
    necessary: "Sadece zorunlu",
    accept: "Kabul et",
    now: ["Şu anki seçimin: tüm çerezler", "Şu anki seçimin: sadece zorunlu"],
  },
  en: {
    title: "cookies?",
    body: "Essential cookies keep the website working. With your permission, we also use analytics and marketing cookies. You can change your choice in the footer.",
    cookies: ["/en/cookies", "Cookie policy"],
    privacy: ["/en/privacy", "Privacy notice"],
    necessary: "Essential only",
    accept: "Accept all",
    now: ["Your current choice: all cookies", "Your current choice: essential only"],
  },
  de: {
    title: "cookies?",
    body: "Notwendige Cookies halten die Website am Laufen. Mit deiner Zustimmung nutzen wir auch Analyse- und Marketing-Cookies. Du kannst deine Auswahl unten auf der Seite ändern.",
    cookies: ["/de/cookies", "Cookie-Richtlinie"],
    privacy: ["/de/datenschutz", "Datenschutzhinweise"],
    necessary: "Nur notwendige",
    accept: "Alle akzeptieren",
    now: ["Deine Auswahl: alle Cookies", "Deine Auswahl: nur notwendige"],
  },
} as const;
