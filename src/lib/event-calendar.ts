import { siteEvents, type SiteEvent } from "./site-events.ts";

/** Exact start and end of an event page's night, once both are known. Times are Türkiye time. */
export function calendarEvent(path: string, events: SiteEvent[] = siteEvents) {
  const event = events.find((item) => item.published && item.href === path);
  if (!event?.time || !event.endTime) return undefined;
  const at = (time: string) => `${event.dateIso}T${time.replace(".", ":")}:00+03:00`;
  return {
    title: `${event.title} · ${event.city}`,
    startsAt: at(event.time),
    endsAt: at(event.endTime),
  };
}
