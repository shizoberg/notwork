import { createFileRoute } from "@tanstack/react-router";
import { sahneDemo } from "@/components/EventNight";
import type { EventProductConfig } from "@/components/EventProductPage";
import { TicketTestPage } from "@/components/TicketTestPage";
import { biletimgoTickets } from "@/lib/biletimgo-tickets";
import { interviewSlide } from "@/lib/interview-slide";
import { createSeo } from "@/lib/seo";
import { eventConfig as sahne } from "./22-kasim";

const photos = [
  { n: 14, label: "sahne", alt: "Sahnede hikayesini anlatan konuşmacı" },
  { n: 22, label: "mikrofon", alt: "Sahnede mikrofon ve notwork perdesi" },
  { n: 8, label: "sohbet", alt: "Sahnede sohbet eden iki kişi" },
  { n: 26, label: "salon", alt: "Salonda oturan katılımcılar" },
  { n: 3, label: "networking", alt: "Sohbet eden katılımcılar" },
];

export const eventConfig: EventProductConfig = {
  ...sahne,
  trackingId: "notwork-sahne-2027-01-17-izmir",
  trackingName: "notwork sahne · İzmir",
  imageTitle: "notwork sahne",
  imageSubtitle: "17 ocak · izmir",
  titleLines: ["notwork sahne"],
  titleSubtitle: undefined,
  date: "17 Ocak 2027",
  day: "Pazar",
  time: "20.00–23.00",
  city: "İzmir",
  capacityLabel: "İzmir",
  description:
    "Sahnede 3 başarısızlık hikayesi dinle. Ardından Match ile grubunu bul ve seni en çok etkileyen hikayeyle sohbete başla.",
  descriptionContent: undefined,
  tags: ["Başarısızlık hikayeleri", "İlham verici"],
  gallery: [
    ...photos.map(({ n, label, alt }) => ({
      src: `/community/${n}.jpg`,
      label,
      alt,
      hideSubtitle: n !== 14,
    })),
    interviewSlide(
      1,
      "Röportaj: Bir katılımcı başarısızlık hikayelerini dinledikten sonra konuşuyor",
    ),
  ],
  tickets: biletimgoTickets({
    slug: "notwork-sahne-izmir-17-ocak",
    single: { price: 850, id: 81168 },
    duo: { price: 1500, id: 81172 },
  }),
  startsAt: "2027-01-17T20:00:00+03:00",
  earlyCard: true,
  interviews: true,
  nightDemo: sahneDemo,
  night: [
    {
      title: "sahnede 3 hikaye",
      text: "Üç kişi sahneye çıkar, başarısızlık hikayesini kendi ağzından anlatır.",
    },
    {
      title: "mikrofon sende",
      text: "Mikrofonu salona uzatıyoruz. Soru sor, yorum yap ya da kendi hikayeni anlat.",
    },
    {
      title: "Match ile tanış",
      text: "Match grubunu bulur. Seni en çok etkileyen hikayeyle sohbete başlarsınız.",
    },
  ],
  ticketGift: undefined,
  ticketPerk: "Bir içecek dahil",
  ticketUrl: "https://www.biletimgo.com/etkinlik/notwork-sahne-izmir-17-ocak-35896",
  waitlist: undefined,
  flow: [],
};

export const Route = createFileRoute("/17-ocak")({
  head: () =>
    createSeo({
      title: "notwork sahne · 17 Ocak 2027, İzmir",
      description:
        "3 başarısızlık hikayesi dinle, doğru kişiyle eşleş. notwork sahne 17 Ocak 2027 Pazar günü İzmir Rene Lokal'de. Tek kişilik 850 TL, iki kişilik 1500 TL, içecek dahil.",
      path: "/17-ocak",
    }),
  component: () => <TicketTestPage config={eventConfig} />,
});
