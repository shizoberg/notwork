import { eventStats } from "@/lib/event-stats";
import { createFileRoute } from "@tanstack/react-router";
import { PastEventPage } from "@/components/PastEventPage";
import { communityPhotos } from "@/lib/community-photos";
import { munichAlternates } from "@/lib/munich-event";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/de/en/12-december")({
  head: () => {
    const seo = createSeo({
      title: "notwork sahne · 12 December 2026 · Munich",
      description: "12 December 2026 at Kulturhaus Milbertshofen, Munich. Numbers and photos from the notwork sahne night.",
      path: "/de/en/12-december",
    });
    return { ...seo, links: [...seo.links, ...munichAlternates] };
  },
  component: () => (
    <PastEventPage
    stats={eventStats["2026-12-12"]}
      title="notwork sahne"
      date="12 December 2026"
      venue="Kulturhaus Milbertshofen · Munich"
      photos={communityPhotos}
      english
    />
  ),
});
