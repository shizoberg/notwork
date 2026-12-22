import { createFileRoute } from "@tanstack/react-router";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
import { WHATSAPP_CHANNEL_URL } from "@/components/WhatsAppChannelCta";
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
  trackingId: "notwork-kulis-2027-01-24",
  trackingName: "notwork kulis",
  imageTitle: "notwork kulis",
  imageSubtitle: "24 ocak · izmir",
  titleLines: ["notwork kulis"],
  titleSubtitle: undefined,
  date: "24 Ocak 2027",
  day: "Pazar",
  time: "Saat yakında",
  venue: "Mekan yakında",
  venueUrl: undefined,
  venueAddress: undefined,
  city: "İzmir",
  venuePending: true,
  capacityLabel: "Yakında",
  description:
    "notwork kulis 24 Ocak Pazar günü İzmir'de. Mekan, saat ve biletler açıklandığında önce WhatsApp grubunda duyuracağız.",
  descriptionContent: undefined,
  gallery: stagePhotos.map(({ n, label, alt }) => ({
    src: `/community/${n}.jpg`,
    label,
    alt,
    hideSubtitle: n !== 22,
  })),
  tickets: [],
  ticketGift: undefined,
  ticketUrl: undefined,
  waitlist: {
    url: WHATSAPP_CHANNEL_URL,
    label: "Bilet açılınca haber ver",
    heading: "Biletler yakında",
  },
  flow: [],
};

export const Route = createFileRoute("/24-ocak")({
  head: () =>
    createSeo({
      title: "notwork kulis · 24 Ocak 2027, İzmir",
      description:
        "notwork kulis 24 Ocak 2027 Pazar günü İzmir'de. Mekan ve bilet bilgisi yakında.",
      path: "/24-ocak",
    }),
  component: () => <EventProductPage config={eventConfig} />,
});
