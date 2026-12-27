import { siteEvents, type SiteEvent } from "./site-events.ts";

const siteUrl = "https://notwork.me";

/** An event can go into a calendar once its page, start and end are known. Times are Türkiye time. */
export function calendarEvent(path: string, events: SiteEvent[] = siteEvents) {
  const event = events.find((item) => item.published && item.href === path);
  if (!event?.time || !event.endTime) return undefined;
  const at = (time: string) => `${event.dateIso}T${time.replace(".", ":")}:00+03:00`;
  return {
    id: event.id,
    title: `${event.title} · ${event.city}`,
    startsAt: at(event.time),
    endsAt: at(event.endTime),
    location: `${event.venue}, ${event.city}`,
    url: `${siteUrl}${path}`,
    file: `/takvim${path}.ics`,
  };
}

export type CalendarEvent = NonNullable<ReturnType<typeof calendarEvent>>;

/** 2027-01-17T20:00:00+03:00 as 20270117T170000Z, the form both calendars read. */
const utcStamp = (time: string | Date) =>
  new Date(time).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");

export function googleCalendarUrl(event: CalendarEvent) {
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${utcStamp(event.startsAt)}/${utcStamp(event.endsAt)}`,
    location: event.location,
    details: event.url,
  })}`;
}

const escapeText = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

/** Calendar files allow 75 bytes a line; longer lines continue after a space. */
function foldLine(line: string) {
  const parts = [""];
  let size = 0;
  for (const letter of line) {
    const bytes = new TextEncoder().encode(letter).length;
    if (size + bytes > 74) {
      parts.push("");
      size = 0;
    }
    parts[parts.length - 1] += letter;
    size += bytes;
  }
  return parts.join("\r\n ");
}

/** The .ics file for Apple Calendar and Outlook. */
export function calendarFile(event: CalendarEvent, now = new Date()) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//notwork//etkinlik//TR",
    "BEGIN:VEVENT",
    `UID:${event.id}@notwork.me`,
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART:${utcStamp(event.startsAt)}`,
    `DTEND:${utcStamp(event.endsAt)}`,
    `SUMMARY:${escapeText(event.title)}`,
    `LOCATION:${escapeText(event.location)}`,
    `DESCRIPTION:${escapeText(event.url)}`,
    `URL:${event.url}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(foldLine)
    .join("\r\n");
}
