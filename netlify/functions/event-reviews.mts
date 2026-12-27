import type { Config, Context } from "@netlify/functions";
import { denyAdmin } from "./_admin-auth.mjs";
import { getEventReviewStore } from "./_event-review-store.mjs";

type AdminInput = {
  action?: "delete" | "removePhoto" | "hide" | "unhide" | "findByNames";
  reviewId?: string;
  names?: string[];
};

type ReviewInput = {
  eventId?: string;
  eventTitle?: string;
  name?: string;
  rating?: number;
  comment?: string;
  photoDataUrl?: string;
  privateNote?: string;
  consent?: boolean;
};

type ReviewRow = {
  id: string;
  eventId: string;
  eventTitle: string;
  name: string;
  rating: number;
  comment: string;
  photoDataUrl: string;
  privateNote: string;
  consentAt: string;
  createdAt: string;
  hiddenAt?: string;
};

const allowedEvents: Record<string, string> = {
  "19-aralik-2026": "19 Aralık notwork fast · Sosyal Sahne, İzmir",
  "19-aralik-ankara-2026": "19 Aralık notwork · Ankara",
  "14-aralik-2026": "14 Aralık notwork sahne · Atılım Üniversitesi, Ankara",
  "12-aralik-2026-de": "12 Aralık notwork sahne · Kulturhaus, Münih",
  "22-kasim-2026": "22 Kasım notwork sahne · Rene Lokal",
  "17-eylul-2026": "17 Eylül Chill & Chat · Köşk Alsancak",
  "9-ekim-2026": "11 Ekim notwork Classic · Rene Lokal",
  "21-agustos-2026": "21 Ağustos notwork · House of Rene Lokal",
  "14-temmuz-2026": "14 Temmuz notwork İzmir",
  "22-mayis": "22 Mayıs notwork · İstinyeArt İzmir",
  "10-nisan": "10 Nisan notwork · İstinyeArt İzmir",
  "8-mart": "13 Mart notwork · İstinyeArt İzmir",
  "10-subat": "10 Şubat notwork · İstinyeArt İzmir",
  "16-ocak": "16 Ocak notwork · İstinyeArt İzmir",
  "8-aralik": "4 Aralık notwork · İstinyeArt İzmir",
};

function clean(value: unknown, maxLength: number) {
  return typeof value === "string"
    ? value
        .replace(/[\r\n\t]+/g, " ")
        .trim()
        .slice(0, maxLength)
    : "";
}

function normalizeName(value: string) {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i");
}

function publicReview(review: ReviewRow) {
  const { privateNote: _privateNote, ...publicFields } = review;
  return publicFields;
}

async function findReviewBlob(store: ReturnType<typeof getEventReviewStore>, reviewId: string) {
  const { blobs } = await store.list({ prefix: "reviews/" });

  for (const blob of blobs) {
    const review = (await store.get(blob.key, {
      type: "json",
      consistency: "strong",
    })) as ReviewRow | null;
    if (review?.id === reviewId) return { key: blob.key, review };
  }

  return null;
}

async function deleteReview(store: ReturnType<typeof getEventReviewStore>, reviewId: string) {
  const match = await findReviewBlob(store, reviewId);
  if (!match) return null;
  await store.delete(match.key);
  return publicReview(match.review);
}

async function removeReviewPhoto(store: ReturnType<typeof getEventReviewStore>, reviewId: string) {
  const match = await findReviewBlob(store, reviewId);
  if (!match) return null;
  const updated = { ...match.review, photoDataUrl: "" };
  await store.setJSON(match.key, updated);
  return publicReview(updated);
}

async function setReviewHidden(
  store: ReturnType<typeof getEventReviewStore>,
  reviewId: string,
  hidden: boolean,
) {
  const match = await findReviewBlob(store, reviewId);
  if (!match) return null;
  const updated = {
    ...match.review,
    hiddenAt: hidden ? new Date().toISOString() : undefined,
  };
  await store.setJSON(match.key, updated);
  return publicReview(updated);
}

async function listReviews(store: ReturnType<typeof getEventReviewStore>, eventId: string) {
  const prefix = eventId ? `reviews/${eventId}/` : "reviews/";
  const { blobs } = await store.list({ prefix });
  const rows = await Promise.all(
    blobs.map((blob) => store.get(blob.key, { type: "json", consistency: "strong" })),
  );
  return rows
    .filter((review): review is ReviewRow => Boolean(review) && !(review as ReviewRow).hiddenAt)
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
    .map(publicReview);
}

async function findReviewsByNames(store: ReturnType<typeof getEventReviewStore>, names: string[]) {
  const targets = names.map((name) => normalizeName(clean(name, 70))).filter(Boolean);
  if (targets.length === 0) return [];
  const { blobs } = await store.list({ prefix: "reviews/" });
  const rows = await Promise.all(
    blobs.map((blob) => store.get(blob.key, { type: "json", consistency: "strong" })),
  );
  return (rows.filter(Boolean) as ReviewRow[])
    .filter((review) => targets.some((target) => normalizeName(review.name).includes(target)))
    .map(({ id, name, eventId, createdAt, hiddenAt }) => ({
      id,
      name,
      eventId,
      createdAt,
      hidden: Boolean(hiddenAt),
    }));
}

export default async (request: Request, _context: Context) => {
  const store = getEventReviewStore();

  if (request.method === "GET") {
    const url = new URL(request.url);
    const eventId = clean(url.searchParams.get("event"), 60);
    if (eventId && !allowedEvents[eventId]) return new Response("Invalid event", { status: 400 });
    return Response.json(await listReviews(store, eventId), {
      headers: { "cache-control": "no-store" },
    });
  }

  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (Number(request.headers.get("content-length") || 0) > 1_400_000) {
    return new Response("Payload too large", { status: 413 });
  }

  try {
    const input = (await request.json()) as ReviewInput & AdminInput;

    if (input.action === "findByNames") {
      const denied = await denyAdmin(request);
      if (denied) return denied;
      return Response.json(
        { matches: await findReviewsByNames(store, Array.isArray(input.names) ? input.names : []) },
        { headers: { "cache-control": "no-store" } },
      );
    }

    if (
      input.action === "delete" ||
      input.action === "removePhoto" ||
      input.action === "hide" ||
      input.action === "unhide"
    ) {
      const denied = await denyAdmin(request, input.action === "delete" ? "Yorum silindi" : undefined);
      if (denied) return denied;
      const reviewId = clean(input.reviewId, 80);
      if (!reviewId) return new Response("Yorum id gerekli", { status: 400 });
      const result =
        input.action === "delete"
          ? await deleteReview(store, reviewId)
          : input.action === "removePhoto"
            ? await removeReviewPhoto(store, reviewId)
            : await setReviewHidden(store, reviewId, input.action === "hide");
      if (!result) return new Response("Yorum bulunamadı", { status: 404 });
      return Response.json(
        { ok: true, review: result },
        { headers: { "cache-control": "no-store" } },
      );
    }

    const eventId = clean(input.eventId, 60);
    const rating = Math.round(Number(input.rating));
    const comment = clean(input.comment, 700);
    const photoDataUrl = clean(input.photoDataUrl, 1_100_000);

    if (!allowedEvents[eventId]) return new Response("Etkinlik seçimi gerekli", { status: 400 });
    if (!input.consent)
      return new Response("Yorum ve görsel yayınlama açık rızası gerekli", { status: 400 });
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return new Response("Puan 1-5 arasında olmalı", { status: 400 });
    }
    if (!comment) return new Response("Yorum gerekli", { status: 400 });
    if (photoDataUrl && !photoDataUrl.startsWith("data:image/")) {
      return new Response("Geçersiz fotoğraf", { status: 400 });
    }

    const now = new Date().toISOString();
    const review: ReviewRow = {
      id: crypto.randomUUID(),
      eventId,
      eventTitle: allowedEvents[eventId],
      name: clean(input.name, 70) || "notwork katılımcısı",
      rating,
      comment,
      photoDataUrl,
      privateNote: clean(input.privateNote, 1000),
      consentAt: now,
      createdAt: now,
    };

    await store.setJSON(`reviews/${eventId}/${Date.now()}-${review.id}.json`, review);
    return Response.json(publicReview(review), {
      status: 201,
      headers: { "cache-control": "no-store" },
    });
  } catch {
    return new Response("Invalid payload", { status: 400 });
  }
};

export const config: Config = { path: "/api/event-reviews" };
