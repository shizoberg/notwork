import { eventStats } from "@/lib/event-stats";
import { createFileRoute } from "@tanstack/react-router";
import { PastEventPage } from "@/components/PastEventPage";
import { communityPhotos } from "@/lib/community-photos";
import { munichAlternates } from "@/lib/munich-event";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/de/12-aralik")({
  head: () => {
    const seo = createSeo({
      title: "notwork sahne · 12 Aralık 2026 · Münih",
      description: "12 Aralık 2026 Kulturhaus Milbertshofen, Münih. notwork sahne gecesinden sayılar ve fotoğraflar.",
      path: "/de/12-aralik",
    });
    return { ...seo, links: [...seo.links, ...munichAlternates] };
  },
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
