import { eventStats } from "@/lib/event-stats";
import { createFileRoute } from "@tanstack/react-router";
import { PastEventPage } from "@/components/PastEventPage";
import { communityPhotos } from "@/lib/community-photos";

export const Route = createFileRoute("/de/12-aralik")({
  head: () => ({ meta: [{ title: "notwork sahne · 12 Aralık 2026 · Münih" }] }),
  component: () => (
    <PastEventPage
    stats={eventStats["2026-12-12"]}
      title="notwork sahne"
      date="12 Aralık 2026"
      venue="Kulturhaus Milbertshofen · Münih"
      photos={communityPhotos}
    />
  ),
});
