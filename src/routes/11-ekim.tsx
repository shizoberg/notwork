import { eventStats } from "@/lib/event-stats";
import { createFileRoute } from "@tanstack/react-router";
import { PastEventPage } from "@/components/PastEventPage";
import { nightBreadcrumb } from "@/lib/networking-pages";
import { createSeo } from "@/lib/seo";
import { nightSummary } from "@/lib/event-catalog";
import { eventConfig } from "./9-ekim";

export const Route = createFileRoute("/11-ekim")({
  head: () =>
    createSeo({
      title: "11 Ekim notwork Sahne | İzmir Networking Etkinliği",
      description: "11 Ekim 2026'da İzmir Rene Lokal'de yapılan notwork sahne gecesinin rakamları ve fotoğrafları. Başarısızlık hikayeleri, WordCloud ve Match.",
      path: "/11-ekim",
      breadcrumb: nightBreadcrumb("İzmir", "notwork sahne · 11 Ekim 2026", "/11-ekim"),
      type: "article",
    }),
  component: () => <PastEventPage summary={nightSummary("/11-ekim")} stats={eventStats["2026-10-11"]} title="notwork sahne" date="11 Ekim 2026" venue="Rene Lokal" photos={[...eventConfig.communityGallery, "/community/8.jpg", "/community/14.jpg", "/community/20.jpg", "/community/25.jpg", "/community/26.jpg", "/community/27.jpg"].filter((src, i, all) => all.indexOf(src) === i)} />,
});
