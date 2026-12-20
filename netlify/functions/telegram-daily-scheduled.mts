import type { Config } from "@netlify/functions";
import { dailySummary } from "./_admin-reports.mjs";
import { notify } from "./_telegram.mjs";

// Every morning at 09:00 Türkiye (06:00 UTC): organizer summary on Telegram.
export default async () => {
  await notify(await dailySummary());
};
export const config: Config = { schedule: "0 6 * * *" };
