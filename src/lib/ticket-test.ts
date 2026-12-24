import { hasAnalyticsConsent } from "./cookie-consent.ts";

/** The ticket page test: does less text sell more tickets?
    a = the page as it is, b = the same design with one sentence, one photo and
    the longer parts folded. The earlier test, "tek-gelen", ended on 24 December 2026. */
export const ticketTest = {
  id: "kisa-metin",
  active: true as boolean,
  paths: ["/17-ocak", "/20-ocak", "/23-ocak"],
  /** Visitors each group needs before the result means anything (5% to 8%, 80% power). */
  target: 1060,
};

export type TicketVariant = "a" | "b";
const storageKey = `notwork-test-${ticketTest.id}`;

/** ?v=a or ?v=b shows one version for a look; those visits are not counted. */
export function forcedVariant(search: string): TicketVariant | null {
  const value = new URLSearchParams(search).get("v");
  return value === "a" || value === "b" ? value : null;
}

/** The visitor's group, kept in this browser. Only people who accepted analytics take part. */
export function ticketVariant(): TicketVariant | null {
  if (!ticketTest.active || typeof window === "undefined" || !hasAnalyticsConsent()) return null;
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored === "a" || stored === "b") return stored;
    const variant = crypto.getRandomValues(new Uint8Array(1))[0] % 2 ? "b" : "a";
    window.localStorage.setItem(storageKey, variant);
    return variant;
  } catch {
    return null;
  }
}

/** Added to analytics events from the tested pages, on the live site only. */
export function ticketTestTag(path: string) {
  const page = path.replace(/\/+$/, "");
  if (!ticketTest.paths.includes(page)) return "";
  if (!/^(www\.)?notwork\.me$/.test(window.location.hostname)) return "";
  if (forcedVariant(window.location.search)) return "";
  const variant = ticketVariant();
  return variant ? `${ticketTest.id}:${variant}` : "";
}

export type TicketTestGroup = {
  sessionIds: string[];
  ticketSessionIds: string[];
  soloSessionIds: string[];
};
type DaySummary = { experiments?: Record<string, TicketTestGroup> };

/** Adds up the days. Someone who clicks twice, or on two days in one session, counts once. */
export function ticketTestReport(summaries: DaySummary[]) {
  const group = (variant: TicketVariant) => {
    const all = summaries.flatMap((day) => day.experiments?.[`${ticketTest.id}:${variant}`] ?? []);
    const visitors = new Set(all.flatMap((row) => row.sessionIds)).size;
    const clicked = new Set(all.flatMap((row) => row.ticketSessionIds)).size;
    const solo = new Set(all.flatMap((row) => row.soloSessionIds)).size;
    return { visitors, clicked, solo, rate: visitors ? clicked / visitors : 0 };
  };
  const a = group("a");
  const b = group("b");
  const ready = Math.min(a.visitors, b.visitors) >= ticketTest.target;
  const difference = b.rate - a.rate;
  const spread =
    a.visitors && b.visitors
      ? 1.96 *
        Math.sqrt((a.rate * (1 - a.rate)) / a.visitors + (b.rate * (1 - b.rate)) / b.visitors)
      : 0;
  const result = !ready
    ? "wait"
    : difference - spread > 0
      ? "b"
      : difference + spread < 0
        ? "a"
        : "same";
  return { a, b, difference, spread, result } as const;
}
