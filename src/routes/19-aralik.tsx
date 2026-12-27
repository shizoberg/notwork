import { eventStats } from "@/lib/event-stats";
import { createFileRoute } from "@tanstack/react-router";
import type { EventProductConfig } from "@/components/EventProductPage";
import { PastEventPage } from "@/components/PastEventPage";
import { communityPhotos } from "@/lib/community-photos";
import { nightBreadcrumb } from "@/lib/networking-pages";
import { createSeo } from "@/lib/seo";
import { nightSummary } from "@/lib/event-catalog";
import { eventConfig as fastConfig } from "./10-aralik";

export const eventConfig: EventProductConfig = {
  ...fastConfig,
  ticketUrl: "https://www.biletimgo.com/etkinlik/notwork-fast-hizli-networking-etkinligi-32802",
  trackingId: "notwork-fast-2026-12-19",
  imageSubtitle: "19 aralık · 20.30 · sosyal sahne · bornova",
  date: "19 Aralık 2026",
  day: "Cumartesi",
  time: "20.30",
  venue: "Sosyal Sahne | Bornova",
  city: "",
  venueAddress: "Kazımdirik Mah., Ankara Cad., Folkart Time No: 56/1, İç Kapı: 104, 35100 Bornova/İzmir",
  venueUrl: "https://maps.app.goo.gl/ALwUqua3dqexbD6t6",
  gallery: fastConfig.gallery.filter(item => item.label !== "mekân").map(item => ({
    ...item,
    alt: item.alt.replaceAll("10 Aralık", "19 Aralık"),
    subtitle: item.subtitle?.replaceAll("10 aralık", "19 aralık").replaceAll("20.00", "20.30"),
  })),
  flow: fastConfig.flow.map(step => ({ ...step, time: step.time === "20.00" ? "20.30" : step.time === "21.00" ? "21.30" : step.time === "22.30" ? "23.00" : step.time })),
};
export const Route = createFileRoute("/19-aralik")({
  head: () => createSeo({title:"19 Aralık notwork fast | İzmir Networking Etkinliği",description:"19 Aralık 2026'da İzmir Bornova'daki Sosyal Sahne'de yapılan notwork fast gecesinin rakamları ve fotoğrafları. Match ve Five ile hızlı networking.",path:"/19-aralik",
      breadcrumb: nightBreadcrumb("İzmir", "notwork fast · 19 Aralık 2026", "/19-aralik"),type:"article"}),
  component: () => <PastEventPage summary={nightSummary("/19-aralik")} stats={eventStats["2026-12-19"]} title="notwork fast" date="19 Aralık 2026" venue="Sosyal Sahne · İzmir" photos={communityPhotos} />,
});
