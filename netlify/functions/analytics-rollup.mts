import type { Config, Context } from "@netlify/functions";
import { adminRequest } from "./_admin-auth.mjs";
import {
  isValidDateKey,
  saveDailySummary,
  summarizeDay,
  utcDateKey,
} from "./_analytics-store.mjs";

export default async (request: Request, _context: Context) => {
  try {
    const input = await adminRequest<{ day?: string }>(request);
    if (input instanceof Response) return input;
    const { day } = input;
    if (!isValidDateKey(day) || day >= utcDateKey()) {
      return new Response("Yalnızca tamamlanmış bir gün özetlenebilir", { status: 400 });
    }

    const summary = await summarizeDay(day);
    await saveDailySummary(summary);
    return Response.json({ summary }, { headers: { "cache-control": "no-store, private" } });
  } catch {
    return new Response("Günlük analiz özeti oluşturulamadı", { status: 500 });
  }
};

export const config: Config = { path: "/api/analytics/rollup" };
