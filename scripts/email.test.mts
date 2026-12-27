import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeEmail } from "../src/lib/email.ts";
import { attendedEventSlug, getAttendedEvent } from "../src/lib/attended-events.ts";

test("capital letters never change which mailbox an address points to", () => {
  assert.equal(normalizeEmail(" ILKER@GMAIL.COM "), "ilker@gmail.com");
  assert.equal(normalizeEmail("İlker@Gmail.com"), "ilker@gmail.com");
});
test("addresses once stored with a dotless i compare equal", () => {
  assert.equal(normalizeEmail("ılker@gmaıl.com"), normalizeEmail("ILKER@gmail.com"));
});
test("registry ids and slugs name the same attended event", () => {
  assert.equal(attendedEventSlug("evt_12_aralik_2026_de"), "12-aralik-2026-de");
  assert.equal(getAttendedEvent("evt_9_ekim_2026").title, "11 Ekim 2026");
  assert.equal(getAttendedEvent("9-ekim-2026").title, "11 Ekim 2026");
});
