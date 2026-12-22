import { createFileRoute } from "@tanstack/react-router";
import { PastEventPage } from "@/components/PastEventPage";
import { communityPhotos } from "@/lib/community-photos";

export const Route = createFileRoute("/de/en/12-december")({
  head: () => ({ meta: [{ title: "notwork sahne · 12 December 2026 · Munich" }] }),
  component: () => (
    <PastEventPage
      title="notwork sahne"
      date="12 December 2026"
      venue="Kulturhaus Milbertshofen · Munich"
      photos={communityPhotos}
      english
    />
  ),
});
