import { createFileRoute } from "@tanstack/react-router";
import { calendarEvent, calendarFile } from "@/lib/event-calendar";

// /takvim/17-ocak.ics is the calendar file of the event page /17-ocak.
export const Route = createFileRoute("/takvim/$file")({
  server: {
    handlers: {
      GET: ({ params }) => {
        const name = params.file.match(/^(.+)\.ics$/)?.[1];
        const event = name ? calendarEvent(`/${name}`) : undefined;
        if (!event) return new Response("Etkinlik bulunamadı.", { status: 404 });
        return new Response(calendarFile(event), {
          headers: {
            "content-type": "text/calendar; charset=utf-8",
            "content-disposition": `inline; filename="notwork-${name}.ics"`,
            "x-robots-tag": "noindex",
          },
        });
      },
    },
  },
});
