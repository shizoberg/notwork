import { getStore } from "@netlify/blobs";

// Organizer reports for Telegram: pre-applications, post-event surveys, event registrations.
const stageLabel: Record<string, string> = { fikir: "Fikir", mvp: "MVP", "ilk-musteriler": "İlk müşteriler", buyume: "Büyüme", "yatirim-aldi": "Yatırım aldı" };
const avg = (xs: number[]) => (xs.length ? (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1) : "-");
const day = 24 * 60 * 60_000;

async function readAll<T>(storeName: string, prefix: string) {
  const store = getStore({ name: storeName, consistency: "strong" });
  const { blobs } = await store.list({ prefix });
  const rows: T[] = [];
  for (let i = 0; i < blobs.length; i += 25)
    rows.push(...((await Promise.all(blobs.slice(i, i + 25).map((b) => store.get(b.key, { type: "json" }).catch(() => null)))).filter(Boolean) as T[]));
  return rows;
}

type App = { name: string; company: string; stage: string; email: string; createdAt: string };
export async function applicationsReport(limit = 5) {
  const rows = (await readAll<App>("pre-applications", "applications/")).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const stages: Record<string, number> = {};
  rows.forEach((r) => (stages[r.stage] = (stages[r.stage] || 0) + 1));
  const recent = rows.filter((r) => Date.now() - Date.parse(r.createdAt) < day).length;
  return [
    `🚀 Ön başvurular: ${rows.length} (son 24 saat: ${recent})`,
    Object.entries(stages).map(([k, n]) => `${stageLabel[k] || k}: ${n}`).join(" · "),
    ...rows.slice(0, limit).map((r) => `• ${r.name} · ${r.company} (${stageLabel[r.stage] || r.stage})`),
  ].filter(Boolean).join("\n");
}

type Survey = { eventTitle: string; overallRating: number; connectionRating: number; continuedConnectionRating: number; outcome: string; createdAt: string };
export async function surveyReport() {
  const rows = await readAll<Survey>("post-event-surveys", "responses/");
  const by = new Map<string, Survey[]>();
  rows.forEach((r) => by.set(r.eventTitle, [...(by.get(r.eventTitle) || []), r]));
  const recent = rows.filter((r) => Date.now() - Date.parse(r.createdAt) < day).length;
  const lines = [...by.entries()].map(
    ([title, rs]) => `• ${title}: ${rs.length} cevap · genel ${avg(rs.map((r) => r.overallRating))} · bağlantı ${avg(rs.map((r) => r.connectionRating))} · devam ${avg(rs.map((r) => r.continuedConnectionRating))}`,
  );
  const comments = rows.filter((r) => r.outcome).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3).map((r) => `“${r.outcome.slice(0, 160)}”`);
  return [`📝 Anketler: ${rows.length} cevap (son 24 saat: ${recent})`, ...lines, ...(comments.length ? ["Son yorumlar:", ...comments] : [])].join("\n");
}

export async function eventsReport() {
  const store = getStore({ name: "event-network", consistency: "strong" });
  const { directories } = await store.list({ prefix: "events/", directories: true });
  const lines: string[] = [];
  for (const dir of directories || []) {
    const { blobs } = await store.list({ prefix: `${dir.replace(/\/$/, "")}/live/matchlab/participants/` });
    if (blobs.length) lines.push(`• ${dir.replace(/^events\/evt_|\/$/g, "").replace(/_/g, " ")}: ${blobs.length} kayıt`);
  }
  return ["🎟 Etkinlik kayıtları", ...lines.slice(-12)].join("\n");
}

export async function dailySummary() {
  const [a, s, e] = await Promise.all([applicationsReport(3), surveyReport(), eventsReport()]);
  return ["☀️ notwork günlük özet", "", a, "", s, "", e].join("\n");
}
