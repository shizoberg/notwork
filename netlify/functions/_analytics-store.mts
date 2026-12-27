import { getStore } from "@netlify/blobs";

const rawStoreName = "site-analytics";
const dailyStoreName = "site-analytics-daily";
const dateKeyPattern = /^\d{4}-\d{2}-\d{2}$/;
const heatmapColumns = 24;
const heatmapRows = 60;
const heatmapDevices = ["mobile", "tablet", "desktop"] as const;

type HeatmapDevice = (typeof heatmapDevices)[number];
type HeatmapCells = Record<string, number>;
type PageHeatmap = Record<HeatmapDevice, HeatmapCells>;

export type StoredAnalyticsEvent = {
  id: string;
  timestamp: string;
  type: string;
  path: string;
  sessionId: string;
  label: string;
  target: string;
  value: number;
  referrer: string;
  source: string;
  campaign: string;
  device: string;
  heatX?: number;
  heatY?: number;
  /** Running page test and group, such as "tek-gelen:b". */
  experiment?: string;
};

export type DailyAnalyticsSummary = {
  version: 4;
  date: string;
  updatedAt: string;
  eventCount: number;
  skipped: number;
  counts: Record<string, number>;
  sessionIds: string[];
  ticketClicksByEvent: {
    july14: number;
    august21: number;
    september17: number;
    october11: number;
    november22: number;
    december10: number;
    december19: number;
    january17: number;
    january20: number;
    january23: number;
    germanyDecember12: number;
  };
  pageTimeTotal: number;
  pageTimeCount: number;
  topPages: Record<string, number>;
  topActions: Record<string, number>;
  sources: Record<string, number>;
  scrollDepth: Record<string, number>;
  devices: Record<string, number>;
  buttonActions: Record<string, number>;
  heatmaps: Record<string, PageHeatmap>;
  legacyButtonActionsByPage: Record<string, Record<string, number>>;
  /** Per test and group: who saw it, who clicked a ticket, who clicked a single one. */
  experiments?: Record<
    string,
    { sessionIds: string[]; ticketSessionIds: string[]; soloSessionIds: string[] }
  >;
  pageMetrics: Record<
    string,
    {
      pageViews: number;
      clicks: number;
      ticketClicks: number;
      pageTimeTotal: number;
      pageTimeCount: number;
      sessionIds: string[];
      ticketSessionIds?: string[];
      buttonActions: Record<string, number>;
    }
  >;
};

function increment(values: Record<string, number>, key: string) {
  const normalizedKey = key.trim() || "Belirtilmedi";
  values[normalizedKey] = (values[normalizedKey] || 0) + 1;
}

function emptyPageHeatmap(): PageHeatmap {
  return { mobile: {}, tablet: {}, desktop: {} };
}

function heatmapDevice(value: string): HeatmapDevice {
  return heatmapDevices.includes(value as HeatmapDevice) ? (value as HeatmapDevice) : "desktop";
}

function addHeatmapClick(heatmaps: Record<string, PageHeatmap>, event: StoredAnalyticsEvent) {
  if (
    !Number.isFinite(event.heatX) ||
    !Number.isFinite(event.heatY) ||
    Number(event.heatX) < 0 ||
    Number(event.heatY) < 0
  ) {
    return;
  }
  const x = Math.max(0, Math.min(1_000, Number(event.heatX)));
  const y = Math.max(0, Math.min(1_000, Number(event.heatY)));
  const column = Math.min(heatmapColumns - 1, Math.floor((x / 1_001) * heatmapColumns));
  const row = Math.min(heatmapRows - 1, Math.floor((y / 1_001) * heatmapRows));
  const path = event.path || "/";
  const device = heatmapDevice(event.device);
  const page = heatmaps[path] || emptyPageHeatmap();
  increment(page[device], `${column}:${row}`);
  heatmaps[path] = page;
}

function hasHeatmapCoordinates(event: StoredAnalyticsEvent) {
  return (
    Number.isFinite(event.heatX) &&
    Number.isFinite(event.heatY) &&
    Number(event.heatX) >= 0 &&
    Number(event.heatY) >= 0
  );
}

function isJuly14Ticket(event: StoredAnalyticsEvent) {
  return (
    event.label.includes("14 Temmuz") ||
    event.path.includes("14temmuz") ||
    event.target.includes("notwork-bir-tur-network-eventi-28473")
  );
}

function isAugust21Ticket(event: StoredAnalyticsEvent) {
  return (
    event.label.includes("21 Ağustos") ||
    event.target.includes("notwork-basarisizlik-hikayeleri-networking-club-29731")
  );
}

function isSeptember17Ticket(event: StoredAnalyticsEvent) {
  return (
    event.label.includes("17 Eylül") ||
    event.path.includes("17-eylul") ||
    event.target.includes("/17-eylul") ||
    event.target.includes("notwork-chill-amp-chat-networking-event-30394")
  );
}

function isOctober11Ticket(event: StoredAnalyticsEvent) {
  return (
    event.label.includes("11 Ekim") ||
    event.label.includes("9 Ekim") ||
    event.path.includes("11-ekim") ||
    event.path.includes("9-ekim") ||
    event.target.includes("/11-ekim") ||
    event.target.includes("/9-ekim") ||
    event.target.includes("notwork-basarisizlik-hikayeleri-network-event-30395")
  );
}

function isNovember22Ticket(event: StoredAnalyticsEvent) {
  return (
    event.path.includes("/22-kasim") ||
    event.target.includes("/22-kasim") ||
    event.target.includes("network-etkinligi-32801") ||
    event.label.includes("22 Kasım")
  );
}

function isDecember19Ticket(event: StoredAnalyticsEvent) {
 // The 19 December Ankara copy has its own pages; keep its traffic out of the İzmir ticket stats.
 if ([event.path, event.target].some(value => value.includes("/ankara-19-notwork")) || event.label.includes("Ankara")) return false;
 return event.path.includes("/19-aralik") || event.target.includes("/19-aralik") || event.label.includes("19 Aralık") || event.target.includes("hizli-networking-etkinligi-32802");
}
function isDecember10Ticket(event: StoredAnalyticsEvent) {
 return !isDecember19Ticket(event) && (event.path.includes("/10-aralik") || event.target.includes("/10-aralik") || event.label.includes("10 Aralık") || event.target.includes("networking-eventi-32802"));
}

/** The page itself, a link to it, or the biletimGO page of that event. */
function isEventTicket(event: StoredAnalyticsEvent, page: string, ticketId: string, label: string) {
  return (
    event.path.startsWith(page) ||
    event.target.includes(page) ||
    event.target.includes(ticketId) ||
    event.label.includes(label)
  );
}

export function utcDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function previousUtcDateKey(date = new Date()) {
  const previous = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - 1),
  );
  return utcDateKey(previous);
}

export function getDateKeys(days: number, date = new Date()) {
  const keys: string[] = [];
  for (let index = 0; index < days; index += 1) {
    const current = new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - index),
    );
    keys.push(utcDateKey(current));
  }
  return keys;
}

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !dateKeyPattern.test(value)) return false;
  return utcDateKey(new Date(`${value}T00:00:00.000Z`)) === value;
}

export function summarizeEvents(
  date: string,
  events: StoredAnalyticsEvent[],
  skipped = 0,
): DailyAnalyticsSummary {
  const counts: Record<string, number> = {};
  const topPages: Record<string, number> = {};
  const topActions: Record<string, number> = {};
  const sources: Record<string, number> = {};
  const scrollDepth: Record<string, number> = {};
  const devices: Record<string, number> = {};
  const buttonActions: Record<string, number> = {};
  const heatmaps: Record<string, PageHeatmap> = {};
  const legacyButtonActionsByPage: Record<string, Record<string, number>> = {};
  const pageMetrics = new Map<
    string,
    {
      pageViews: number;
      clicks: number;
      ticketClicks: number;
      pageTimeTotal: number;
      pageTimeCount: number;
      sessionIds: Set<string>;
      ticketSessionIds: Set<string>;
      buttonActions: Record<string, number>;
    }
  >();
  const experiments = new Map<string, { seen: Set<string>; clicked: Set<string>; solo: Set<string> }>();
  const sessionIds = new Set<string>();
  let july14 = 0;
  let august21 = 0;
  let september17 = 0;
  let october11 = 0;
  let november22 = 0;
  let december10 = 0;
  let december19 = 0;
  let january17 = 0;
  let january20 = 0;
  let january23 = 0;
  let germanyDecember12 = 0;
  let pageTimeTotal = 0;
  let pageTimeCount = 0;

  for (const event of events) {
    addHeatmapClick(heatmaps, event);
    if (event.experiment && event.sessionId) {
      const group = experiments.get(event.experiment) || {
        seen: new Set<string>(),
        clicked: new Set<string>(),
        solo: new Set<string>(),
      };
      group.seen.add(event.sessionId);
      if (event.type === "ticket_click") {
        group.clicked.add(event.sessionId);
        if (event.label.includes("Tek kişilik")) group.solo.add(event.sessionId);
      }
      experiments.set(event.experiment, group);
    }
    const path = event.path || "/";
    const page = pageMetrics.get(path) || {
      pageViews: 0,
      clicks: 0,
      ticketClicks: 0,
      pageTimeTotal: 0,
      pageTimeCount: 0,
      sessionIds: new Set<string>(),
      ticketSessionIds: new Set<string>(),
      buttonActions: {},
    };
    if (event.sessionId) page.sessionIds.add(event.sessionId);
    if (event.type === "page_view") page.pageViews += 1;
    if (["click", "ticket_click"].includes(event.type)) {
      page.clicks += 1;
      increment(page.buttonActions, event.label || event.target || "Buton");
      if (!hasHeatmapCoordinates(event)) {
        const legacyActions = legacyButtonActionsByPage[path] || {};
        increment(legacyActions, event.label || event.target || "Buton");
        legacyButtonActionsByPage[path] = legacyActions;
      }
    }
    if (event.type === "ticket_click") {
      page.ticketClicks += 1;
      if (event.sessionId) page.ticketSessionIds.add(event.sessionId);
    }
    if (event.type === "page_time" && event.value > 0) {
      page.pageTimeTotal += event.value;
      page.pageTimeCount += 1;
    }
    pageMetrics.set(path, page);

    increment(counts, event.type);
    if (event.sessionId) sessionIds.add(event.sessionId);
    if (event.device) increment(devices, event.device);

    if (event.type === "page_view") increment(topPages, event.path || "/");
    if (["click", "ticket_click", "form_submit"].includes(event.type)) {
      increment(topActions, event.label || event.type);
    }
    if (event.type === "session_start") {
      increment(sources, event.source || event.referrer || "Doğrudan");
    }
    if (event.type === "scroll_depth") increment(scrollDepth, `${event.value}%`);
    if (["click", "ticket_click"].includes(event.type)) {
      increment(buttonActions, event.label || event.target || "Buton");
    }
    if (event.type === "page_time" && event.value > 0) {
      pageTimeTotal += event.value;
      pageTimeCount += 1;
    }
    if (event.type === "ticket_click") {
      if (isJuly14Ticket(event)) july14 += 1;
      if (isAugust21Ticket(event)) august21 += 1;
      if (isSeptember17Ticket(event)) september17 += 1;
      if (isOctober11Ticket(event)) october11 += 1;
      if (isNovember22Ticket(event)) november22 += 1;
      if (isDecember10Ticket(event)) december10 += 1;
      if (isDecember19Ticket(event)) december19 += 1;
      if (isEventTicket(event, "/17-ocak", "17-ocak-35896", "17 Ocak")) january17 += 1;
      if (isEventTicket(event, "/20-ocak", "20-ocak-35894", "20 Ocak")) january20 += 1;
      if (isEventTicket(event, "/23-ocak", "23-ocak-35895", "23 Ocak")) january23 += 1;
      if (["/de/12-aralik","/de/en/12-december"].includes(event.path) || event.target.includes("zpuPdQi5yRVIwYi5wP42")) germanyDecember12 += 1;
    }
  }

  return {
    version: 4,
    date,
    updatedAt: new Date().toISOString(),
    eventCount: events.length,
    skipped,
    counts,
    sessionIds: [...sessionIds],
    ticketClicksByEvent: { july14, august21, september17, october11, november22, december10, december19, january17, january20, january23, germanyDecember12 },
    pageTimeTotal,
    pageTimeCount,
    topPages,
    topActions,
    sources,
    scrollDepth,
    devices,
    buttonActions,
    heatmaps,
    legacyButtonActionsByPage,
    experiments: Object.fromEntries(
      [...experiments].map(([key, group]) => [
        key,
        {
          sessionIds: [...group.seen],
          ticketSessionIds: [...group.clicked],
          soloSessionIds: [...group.solo],
        },
      ]),
    ),
    pageMetrics: Object.fromEntries(
      [...pageMetrics.entries()].map(([path, page]) => [
        path,
        { ...page, sessionIds: [...page.sessionIds], ticketSessionIds: [...page.ticketSessionIds] },
      ]),
    ),
  };
}

async function loadEvents(keys: string[]) {
  const store = getStore({ name: rawStoreName, consistency: "strong" });
  const events: StoredAnalyticsEvent[] = [];
  let skipped = 0;

  for (let index = 0; index < keys.length; index += 75) {
    const rows = await Promise.all(
      keys.slice(index, index + 75).map(async (key) => {
        try {
          return await store.get(key, { type: "json", consistency: "strong" });
        } catch {
          skipped += 1;
          return null;
        }
      }),
    );
    events.push(...(rows.filter(Boolean) as StoredAnalyticsEvent[]));
  }

  return { events, skipped };
}

export async function getRawAnalyticsDays() {
  const store = getStore({ name: rawStoreName, consistency: "strong" });
  const { directories } = await store.list({ directories: true });
  return directories
    .map((directory) => directory.replace(/\/$/, ""))
    .filter(isValidDateKey)
    .sort();
}

export async function summarizeDay(date: string) {
  if (!isValidDateKey(date)) throw new Error("Geçersiz analiz tarihi");
  const store = getStore({ name: rawStoreName, consistency: "strong" });
  const { blobs } = await store.list({ prefix: `${date}/` });
  const { events, skipped } = await loadEvents(blobs.map((blob) => blob.key));
  return summarizeEvents(date, events, skipped);
}

export async function getDailySummary(date: string) {
  const store = getStore({ name: dailyStoreName, consistency: "strong" });
  try {
    return (await store.get(date, {
      type: "json",
      consistency: "strong",
    })) as DailyAnalyticsSummary | null;
  } catch {
    return null;
  }
}

export async function saveDailySummary(summary: DailyAnalyticsSummary) {
  const store = getStore({ name: dailyStoreName, consistency: "strong" });
  await store.setJSON(summary.date, summary);
}

export async function loadRecentEvents(dateKeys: string[], limit = 500) {
  const store = getStore({ name: rawStoreName, consistency: "strong" });
  const candidateKeys: Array<{ key: string; timestamp: number }> = [];

  for (const date of dateKeys) {
    const { blobs } = await store.list({ prefix: `${date}/` });
    candidateKeys.push(
      ...blobs.map((blob) => ({
        key: blob.key,
        timestamp: Number(blob.key.split("/")[1]?.split("-")[0]),
      })),
    );
    if (candidateKeys.length > limit) break;
  }

  const sortedKeys = candidateKeys
    .filter((item) => Number.isFinite(item.timestamp))
    .sort((first, second) => second.timestamp - first.timestamp);
  const truncated = sortedKeys.length > limit;
  const { events, skipped } = await loadEvents(sortedKeys.slice(0, limit).map((item) => item.key));
  events.sort((first, second) => second.timestamp.localeCompare(first.timestamp));

  return { events, skipped, truncated };
}
