import { createFileRoute } from "@tanstack/react-router";
import { kulisDemo } from "@/components/EventNight";
import type { EventProductConfig } from "@/components/EventProductPage";
import { SoloTicketPage } from "@/components/TicketTestPage";
import { biletimgoTickets } from "@/lib/biletimgo-tickets";
import { interviewSlide } from "@/lib/interview-slide";
import { createSeo } from "@/lib/seo";
import { eventConfig as sahne } from "./22-kasim";

// Stage photos from earlier notwork nights; the opening one is the empty stage.
const stagePhotos = [
  { n: 22, label: "kulis", alt: "Sahnede tek başına duran mikrofon ve notwork afişi" },
  { n: 24, label: "sahne", alt: "Sahnede mikrofonla konuşan konuşmacı" },
  { n: 8, label: "sohbet", alt: "Sahnede sohbet eden iki kişi" },
  { n: 21, label: "sunum", alt: "Karanlık salonda ekran önünde sunum" },
  { n: 14, label: "hikaye", alt: "Sahnede hikayesini anlatan konuşmacı" },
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
    "İşte yaşadığın mobbingi isimsiz yaz, sahnede birlikte değerlendirelim. Bir psikolog veya avukat da ikinci yorumu yapsın.",
  descriptionContent: undefined,
  tags: ["Mobbing hikayeleri", "Uzman yorumu"],
  gallery: [
    ...stagePhotos.map(({ n, label, alt }) => ({
      src: `/community/${n}.jpg`,
      label,
      alt,
      hideSubtitle: n !== 22,
    })),
    interviewSlide(2, "Röportaj: Etkinlikte yeni insanlarla tanışan bir katılımcı anlatıyor"),
  ],
  tickets: biletimgoTickets({
    slug: "notwork-kulis-izmir-23-ocak",
    single: { price: 600, id: 81169 },
    duo: { price: 1100, id: 81171 },
  }),
  startsAt: "2027-01-23T20:30:00+03:00",
  earlyCard: true,
  interviews: true,
  nightDemo: kulisDemo,
  night: [
    {
      title: "yaşadığını yaz",
      text: "İşte yaşadığın mobbingi telefonundan isimsiz yaz. Önce ekibimiz okur.",
    },
    {
      title: "sahnede konuşalım",
      text: "Onaylanan yazıları sahneye taşıyıp birlikte değerlendiriyoruz.",
    },
    {
      title: "uzmandan ikinci yorum",
      text: "Bir psikolog veya avukat da aynı hikayeyi kendi alanından yorumlar.",
    },
    {
      title: "Match ile tanış",
      text: "Match seni grubunla eşleştirir, sohbet sahneden sonra da sürer.",
    },
  ],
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
        "İşte yaşadığın mobbingi isimsiz yaz, sahnede birlikte değerlendirelim. Psikolog veya avukat yorumuyla notwork kulis, 23 Ocak 2027'de İzmir Sosyal Sahne'de.",
      path: "/23-ocak",
    }),
  component: () => <SoloTicketPage config={eventConfig} />,
});
