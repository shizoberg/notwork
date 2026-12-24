import type { Config, Context } from "@netlify/functions";
import { denyAdmin } from "./_admin-auth.mjs";
import type { EventFlowStep } from "../../src/lib/event-flow.ts";
import { mutateEventFlow, readEventFlow } from "./_event-flow-store.mjs";
import { probeNtwAi } from "./_ntw-ai.mjs";
import { probeStorageLoad } from "./_load-diagnostic.mjs";

type AdminInput = {
  password?: string;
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
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  try {
    const input = (await request.json()) as AdminInput;
    const denied = await denyAdmin(request, input.password);
    if (denied) return denied;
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
    return new Response(error instanceof Error ? error.message : "Etkinlik akışı güncellenemedi", {
      status: 400,
    });
  }
};

export const config: Config = { path: "/api/admin/events/flow" };
