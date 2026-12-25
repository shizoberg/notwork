import type { Config, Context } from "@netlify/functions";
import { adminError, adminRequest } from "./_admin-auth.mjs";
import {
  archiveEvent,
  createEvent,
  ensureEventRegistrySeeded,
  getEvent,
  getEventNamespaces,
  getEventRegistryInfo,
  getPrimaryEventId,
  listEvents,
  setPrimaryEvent,
  updateEvent,
  type EventDraft,
} from "./_event-registry-store.mjs";

type AdminInput = {
  action?: "list" | "get" | "create" | "update" | "archive" | "setPrimary";
  eventId?: string;
  slug?: string;
  event?: EventDraft;
  expectedRevision?: number;
};

function identifier(input: AdminInput) {
  return input.eventId?.trim() || input.slug?.trim() || "";
}

async function payload(selectedIdentifier = "") {
  const [events, primaryEventId] = await Promise.all([listEvents(), getPrimaryEventId()]);
  const selectedEvent = selectedIdentifier ? await getEvent(selectedIdentifier) : undefined;
  return {
    events,
    selectedEvent: selectedEvent || undefined,
    namespaces: selectedEvent ? getEventNamespaces(selectedEvent) : undefined,
    registry: getEventRegistryInfo(primaryEventId),
  };
}

export default async (request: Request, _context: Context) => {
  try {
    const input = await adminRequest<AdminInput>(request);
    if (input instanceof Response) return input;
    await ensureEventRegistrySeeded();
    const action = input.action || "list";

    if (action === "list") {
      return Response.json(await payload(), {
        headers: { "cache-control": "no-store, private" },
      });
    }

    if (action === "get") {
      const selectedIdentifier = identifier(input);
      if (!selectedIdentifier) return new Response("Etkinlik seçimi gerekli", { status: 400 });
      const event = await getEvent(selectedIdentifier);
      if (!event) return new Response("Etkinlik bulunamadı", { status: 404 });
      return Response.json(await payload(event.id), {
        headers: { "cache-control": "no-store, private" },
      });
    }

    if (action === "create") {
      const event = await createEvent(input.event || {});
      return Response.json(await payload(event.id), {
        status: 201,
        headers: { "cache-control": "no-store, private" },
      });
    }

    if (action === "update") {
      const selectedIdentifier = identifier(input);
      if (!selectedIdentifier) return new Response("Etkinlik seçimi gerekli", { status: 400 });
      const event = await updateEvent(selectedIdentifier, {
        ...(input.event || {}),
        expectedRevision: input.expectedRevision ?? input.event?.expectedRevision,
      });
      return Response.json(await payload(event.id), {
        headers: { "cache-control": "no-store, private" },
      });
    }

    if (action === "archive") {
      const selectedIdentifier = identifier(input);
      if (!selectedIdentifier) return new Response("Etkinlik seçimi gerekli", { status: 400 });
      const event = await archiveEvent(selectedIdentifier, input.expectedRevision);
      return Response.json(await payload(event.id), {
        headers: { "cache-control": "no-store, private" },
      });
    }

    if (action === "setPrimary") {
      const selectedIdentifier = identifier(input);
      if (!selectedIdentifier) return new Response("Etkinlik seçimi gerekli", { status: 400 });
      const event = await setPrimaryEvent(selectedIdentifier);
      if (!event) return new Response("Etkinlik bulunamadı", { status: 404 });
      return Response.json(await payload(event.id), {
        headers: { "cache-control": "no-store, private" },
      });
    }

    return new Response("Geçersiz işlem", { status: 400 });
  } catch (error) {
    return adminError(error, "Etkinlik işlemi tamamlanamadı");
  }
};

export const config: Config = { path: "/api/admin/events" };
