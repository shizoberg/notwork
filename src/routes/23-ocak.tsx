import { createFileRoute } from "@tanstack/react-router";
import type { EventProductConfig } from "@/components/EventProductPage";
import { SoloTicketPage } from "@/components/TicketTestPage";
import { biletimgoTickets } from "@/lib/biletimgo-tickets";
import { createSeo } from "@/lib/seo";
import { eventConfig as sahne } from "./22-kasim";

// Stage photos from earlier notwork nights; the opening one is the empty stage.
const stagePhotos = [
  { n: 22, label: "kulis", alt: "Sahnede tek başına duran mikrofon ve notwork afişi" },
  { n: 24, label: "sahne", alt: "Sahnede mikrofonla konuşan konuşmacı" },
  { n: 8, label: "sohbet", alt: "Sahnede sohbet eden iki kişi" },
  { n: 21, label: "sunum", alt: "Karanlık salonda ekran önünde sunum" },
  { n: 14, label: "hikaye", alt: "Sahnede hikayesini anlatan konuşmacı" },
  { n: 26, label: "salon", alt: "Salonda oturan katılımcılar" },
];

export const eventConfig: EventProductConfig = {
  ...sahne,
  trackingId: "notwork-kulis-2027-01-23",
  trackingName: "notwork kulis",
  imageTitle: "notwork kulis",
  imageSubtitle: "23 ocak · izmir",
  titleLines: ["notwork kulis"],
  titleSubtitle: undefined,
  date: "23 Ocak 2027",
  day: "Cumartesi",
  time: "20.30–23.30",
  venue: "Sosyal Sahne · Folkart Time",
  venueUrl: "https://maps.app.goo.gl/ALwUqua3dqexbD6t6",
  venueAddress: undefined,
  city: "İzmir",
  venuePending: false,
  capacityLabel: "İzmir",
  description:
    "Şu sıralar neyi çözmeye çalışıyorsun? Fikrini masaya getir, benzer bir sorunu başkalarının nasıl çözdüğünü dinle.",
  descriptionContent: undefined,
  tags: ["Fikir paylaşımı", "Serbest sohbet"],
  gallery: stagePhotos.map(({ n, label, alt }) => ({
    src: `/community/${n}.jpg`,
    label,
    alt,
    hideSubtitle: n !== 22,
  })),
  tickets: biletimgoTickets({
    slug: "notwork-kulis-izmir-23-ocak",
    single: { price: 600, id: 81169 },
    duo: { price: 1100, id: 81171 },
    soloNote: "Tek gelebilirsin. Bir sohbet konusu yeter.",
  }),
  startsAt: "2027-01-23T20:30:00+03:00",
  earlyCard: true,
  interviews: true,
  ticketGift: undefined,
  ticketUrl: "https://www.biletimgo.com/etkinlik/notwork-kulis-izmir-23-ocak-35895",
  waitlist: undefined,
  flow: [],
};

export const Route = createFileRoute("/23-ocak")({
  head: () =>
    createSeo({
      title: "notwork kulis · 23 Ocak 2027, İzmir",
      description:
        "notwork kulis 23 Ocak 2027 Cumartesi günü İzmir'de. Sosyal Sahne · Folkart Time, saat 20.30.",
      path: "/23-ocak",
    }),
  component: () => <SoloTicketPage config={eventConfig} />,
});
