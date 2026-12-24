import { useLocation } from "@tanstack/react-router";
import { useLayoutEffect, useState } from "react";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
import { COOKIE_CONSENT_CHANGED_EVENT } from "@/lib/cookie-consent";
import { forcedVariant, ticketTest, ticketVariant, type TicketVariant } from "@/lib/ticket-test";

const useBrowserLayoutEffect = typeof window === "undefined" ? () => {} : useLayoutEffect;

/** A January ticket page. While the test is active it shows half its visitors the part for people coming alone. */
export function TicketTestPage({ config }: { config: EventProductConfig }) {
  const { searchStr } = useLocation();
  const [assigned, setAssigned] = useState<TicketVariant>("a");
  useBrowserLayoutEffect(() => {
    const sync = () => setAssigned(ticketVariant() ?? "a");
    sync();
    window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_CHANGED_EVENT, sync);
  }, []);
  const variant = ticketTest.active ? assigned : "b";
  if ((forcedVariant(searchStr) ?? variant) === "a") return <EventProductPage config={config} />;
  return <SoloTicketPage config={config} />;
}

/** The ticket page with the part for people coming alone. */
export function SoloTicketPage({ config }: { config: EventProductConfig }) {
  return (
    <EventProductPage
      config={{
        ...config,
        descriptionContent: (
          <>
            {config.descriptionContent || config.description}
            <span className="ep-solo-note">
              <b>Tek geliyorsan hiç dert etme</b>
              Match seni grubunla eşleştirir, ilk sohbet sorunu da biz hazırlarız.
            </span>
          </>
        ),
      }}
    >
      <section className="ep-solo">
        <div className="ev-in">
          <img src="/community/3.jpg" alt="Etkinlikte sohbet eden katılımcılar" loading="lazy" />
          <div>
            <h2>tek geliyorsan hiç dert etme</h2>
            <p>Kapıdan girdiğinde kimseyi tanımak zorunda değilsin.</p>
            <ol>
              <li>Kiminle tanışmak istediğini yaz.</li>
              <li>Match seni grubunla eşleştirsin.</li>
              <li>İlk sohbet sorusu bizden.</li>
            </ol>
          </div>
        </div>
      </section>
    </EventProductPage>
  );
}
