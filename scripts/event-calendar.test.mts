import assert from "node:assert/strict";
import test from "node:test";
import { calendarEvent, calendarFile, googleCalendarUrl } from "../src/lib/event-calendar.ts";
import type { SiteEvent } from "../src/lib/site-events.ts";

const event: SiteEvent = {
  id: "deneme",
  dateIso: "2027-01-17",
  title: "notwork sahne",
  city: "İzmir",
  venue: "Uzun, isimli; bir mekânın çok uzun açık adresi ve üçüncü kat girişi",
  time: "20.30",
  endTime: "23.00",
  href: "/deneme",
  image: "/x.jpg",
  published: true,
};

test("both calendars get the same start and end, in Türkiye time", () => {
  const entry = calendarEvent("/deneme", [event])!;
  const dates = new URL(googleCalendarUrl(entry)).searchParams.get("dates");
  assert.equal(dates, "20270117T173000Z/20270117T200000Z");
  const file = calendarFile(entry, new Date("2026-12-27T10:00:00Z"));
  assert.match(file, /\r\nDTSTART:20270117T173000Z\r\nDTEND:20270117T200000Z\r\n/);
  assert.match(file, /\r\nDTSTAMP:20261227T100000Z\r\n/);
});

test("long places survive folding and escaping", () => {
  const file = calendarFile(calendarEvent("/deneme", [event])!);
  for (const line of file.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(
    file
      .replaceAll("\r\n ", "")
      .includes("Uzun\\, isimli\\; bir mekânın çok uzun açık adresi ve üçüncü kat girişi\\, İzmir"),
  );
});

test("no calendar entry without an end time, a page or publication", () => {
  assert.equal(calendarEvent("/deneme", [{ ...event, endTime: undefined }]), undefined);
  assert.equal(calendarEvent("/deneme", [{ ...event, published: false }]), undefined);
  assert.equal(calendarEvent("/baska", [event]), undefined);
});
