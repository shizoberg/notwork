import type { Config, Context } from "@netlify/functions";
import { adminError, adminRequest } from "./_admin-auth.mjs";
import type { EventFlowStep } from "../../src/lib/event-flow.ts";
import { mutateEventFlow, readEventFlow } from "./_event-flow-store.mjs";
import { probeNtwAi } from "./_ntw-ai.mjs";
import { probeStorageLoad } from "./_load-diagnostic.mjs";

type AdminInput = {
  event?: string;
  action?:
    | "get"
    | "configure"
    | "start"
    | "advance"
    | "complete"
    | "reset"
    | "addNotice"
    | "removeNotice"
    | "diagnoseAi"
    | "diagnoseLoad";
  sampleSize?: 20 | 100;
  steps?: EventFlowStep[];
  notice?: string;
  noticeId?: string;
};

export default async (request: Request, _context: Context) => {
  try {
    const input = await adminRequest<AdminInput>(request);
    if (input instanceof Response) return input;
    if (!input.event?.trim()) return new Response("Etkinlik seçimi gerekli", { status: 400 });
    const action = input.action || "get";
    if (action === "diagnoseAi") {
      const scope =
        input.event === "9-ekim-2026" ? "evt_9_ekim_2026-healthcheck" : "healthcheck";
      return Response.json(await probeNtwAi(scope), {
        headers: { "cache-control": "no-store, private" },
      });
    }
    if (action === "diagnoseLoad") {
      if (input.sampleSize !== 20 && input.sampleSize !== 100)
        return new Response("Geçersiz test boyutu", { status: 400 });
      return Response.json(await probeStorageLoad(input.sampleSize), {
        headers: { "cache-control": "no-store, private" },
      });
    }
    const flow =
      action === "get"
        ? await readEventFlow(input.event)
        : await mutateEventFlow(input.event, action, input);
    return Response.json(flow, { headers: { "cache-control": "no-store, private" } });
  } catch (error) {
    return adminError(error, "Etkinlik akışı güncellenemedi");
  }
};

export const config: Config = { path: "/api/admin/events/flow" };
