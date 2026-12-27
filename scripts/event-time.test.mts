import assert from "node:assert/strict";
import test from "node:test";
import { fromZonedInput, toZonedInput } from "../src/lib/event-time.ts";

test("event times keep the clock of the event's city", () => {
  assert.equal(toZonedInput("2026-12-12T16:00:00.000Z", "Europe/Berlin"), "2026-12-12T17:00");
  assert.equal(toZonedInput("2026-12-12T16:00:00.000Z", "Europe/Istanbul"), "2026-12-12T19:00");
  assert.equal(fromZonedInput("2026-12-12T17:00", "Europe/Berlin"), "2026-12-12T16:00:00.000Z");
  assert.equal(fromZonedInput("2027-01-17T00:15", "Europe/Istanbul"), "2027-01-16T21:15:00.000Z");
});

test("summer time and the days the clocks change", () => {
  for (const wall of [
    "2027-07-01T19:30",
    "2027-03-28T01:30",
    "2027-03-28T03:30",
    "2027-10-31T12:00",
  ])
    assert.equal(toZonedInput(fromZonedInput(wall, "Europe/Berlin"), "Europe/Berlin"), wall);
});

test("empty and broken values stay empty", () => {
  for (const value of ["", "abc"]) {
    assert.equal(toZonedInput(value, "Europe/Istanbul"), "");
    assert.equal(fromZonedInput(value, "Europe/Istanbul"), "");
  }
});
