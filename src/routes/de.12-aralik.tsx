import { eventStats } from "@/lib/event-stats";
import { createFileRoute } from "@tanstack/react-router";
import { PastEventPage } from "@/components/PastEventPage";
import { communityPhotos } from "@/lib/community-photos";
import { munichAlternates } from "@/lib/munich-event";
import { nightBreadcrumb } from "@/lib/networking-pages";
import { createSeo } from "@/lib/seo";
import { nightSummary } from "@/lib/event-catalog";

export const Route = createFileRoute("/de/12-aralik")({
  head: () => {
    const seo = createSeo({
      title: "12 Aralık notwork sahne | Münih Networking Etkinliği",
      description: "12 Aralık 2026'da Münih Kulturhaus Milbertshofen'da yapılan Türkçe networking gecesi. notwork sahneden sayılar ve fotoğraflar.",
      path: "/de/12-aralik",
      breadcrumb: nightBreadcrumb("Münih", "notwork sahne · 12 Aralık 2026", "/de/12-aralik"),
    });
    return { ...seo, links: [...seo.links, ...munichAlternates] };
  },
  component: () => (
    <PastEventPage summary={nightSummary("/de/12-aralik")}
    stats={eventStats["2026-12-12"]}
      title="notwork sahne"
      date="12 Aralık 2026"
      venue="Kulturhaus Milbertshofen · Münih"
      photos={communityPhotos}
    />
  ),
});
