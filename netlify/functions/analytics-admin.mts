import type { Config, Context } from "@netlify/functions";
import { denyAdmin } from "./_admin-auth.mjs";
import {
  getDailySummary,
  getDateKeys,
  getRawAnalyticsDays,
  loadRecentEvents,
  summarizeDay,
  utcDateKey,
} from "./_analytics-store.mjs";

export default async (request: Request, _context: Context) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

  try {
    const { password, days = 30 } = (await request.json()) as { password?: string; days?: number };
    const denied = await denyAdmin(request, password);
    if (denied) return denied;

    const safeDays = Math.max(1, Math.min(90, Number(days) || 30));
    const requestedDates = getDateKeys(safeDays);
    const today = utcDateKey();
    const rawDays = new Set(await getRawAnalyticsDays());
    const completedDates = requestedDates.filter((date) => date !== today);
    const storedSummaries = await Promise.all(
      completedDates.map(async (date) => ({ date, summary: await getDailySummary(date) })),
    );
    const summaries = storedSummaries.flatMap(({ summary }) => (summary ? [summary] : []));
    const missingDays = storedSummaries
      .filter(
        ({ date, summary }) =>
          rawDays.has(date) &&
          (!summary ||
            summary.version !== 4 ||
            !summary.heatmaps ||
            !summary.legacyButtonActionsByPage ||
            !summary.pageMetrics ||
            typeof summary.ticketClicksByEvent?.september17 !== "number" ||
            typeof summary.ticketClicksByEvent?.october11 !== "number" ||
            typeof summary.ticketClicksByEvent?.december19 !== "number" ||
            typeof summary.ticketClicksByEvent?.germanyDecember12 !== "number"),
      )
      .map(({ date }) => date);

    if (rawDays.has(today)) summaries.push(await summarizeDay(today));
    summaries.sort((first, second) => first.date.localeCompare(second.date));

    const recent = await loadRecentEvents(requestedDates);
    const coverage = {
      from: requestedDates.at(-1) || today,
      to: requestedDates[0] || today,
      requestedDays: safeDays,
      activityDays: summaries.length + missingDays.length,
      readyDays: summaries.length,
      missingDays,
      isComplete: missingDays.length === 0,
      generatedAt: new Date().toISOString(),
    };

    return Response.json(
      {
        schemaVersion: 6,
        events: recent.events,
        summaries,
        days: safeDays,
        missingDays,
        coverage,
        truncated: recent.truncated,
        skipped: recent.skipped + summaries.reduce((total, summary) => total + summary.skipped, 0),
      },
      {
        headers: {
          "cache-control": "no-store, private",
          "x-analytics-schema": "6",
        },
      },
    );
  } catch {
    return new Response("Rapor alınamadı", { status: 500 });
  }
};

export const config: Config = { path: "/api/analytics/admin" };
