import { createFileRoute } from "@tanstack/react-router";
import { sahneDemo } from "@/components/EventNight";
import type { EventProductConfig } from "@/components/EventProductPage";
import { TicketTestPage } from "@/components/TicketTestPage";
import { biletimgoTickets } from "@/lib/biletimgo-tickets";
import { interviewSlide } from "@/lib/interview-slide";
import { createSeo } from "@/lib/seo";
import { eventConfig as sahne } from "./22-kasim";

const photos = [
  { n: 8, label: "sahne", alt: "Sahnede sohbet eden iki kişi" },
  { n: 14, label: "hikaye", alt: "Sahnede hikayesini anlatan konuşmacı" },
  { n: 26, label: "salon", alt: "Salonda oturan katılımcılar" },
  { n: 21, label: "sunum", alt: "Karanlık salonda ekran önünde sunum" },
  { n: 3, label: "networking", alt: "Sohbet eden katılımcılar" },
];

export const eventConfig: EventProductConfig = {
  ...sahne,
  trackingId: "notwork-sahne-2027-01-20-ankara",
  trackingName: "notwork sahne · Ankara",
  imageTitle: "notwork sahne",
  imageSubtitle: "20 ocak · ankara",
  titleLines: ["notwork sahne"],
  titleSubtitle: undefined,
  date: "20 Ocak 2027",
  day: "Çarşamba",
  time: "20.00–23.00",
  venue: "El Paso Batıkent",
  venueUrl: "https://maps.app.goo.gl/t4Tpvwr1MRceYEKd7?g_st=iw",
  venueAddress: undefined,
  venuePending: false,
  city: "Ankara",
  capacityLabel: "Ankara",
  description:
    "Sahnede 3 başarısızlık hikayesi dinle. Ardından Match ile grubunu bul ve seni en çok etkileyen hikayeyle sohbete başla.",
  descriptionContent: undefined,
  tags: ["Başarısızlık hikayeleri", "İlham verici"],
  gallery: [
    ...photos.map(({ n, label, alt }) => ({
      src: `/community/${n}.jpg`,
      label,
      alt,
      hideSubtitle: n !== 8,
    })),
    interviewSlide(
      1,
      "Röportaj: Bir katılımcı başarısızlık hikayelerini dinledikten sonra konuşuyor",
    ),
  ],
  tickets: biletimgoTickets({
    slug: "notwork-sahne-ankara-20-ocak",
    single: { price: 600, id: 81170 },
    duo: { price: 1100, id: 81173 },
  }),
  startsAt: "2027-01-20T20:00:00+03:00",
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
  ticketUrl: "https://www.biletimgo.com/etkinlik/notwork-sahne-ankara-20-ocak-35894",
  waitlist: undefined,
  flow: [],
};

export const Route = createFileRoute("/20-ocak")({
  head: () =>
    createSeo({
      title: "notwork sahne · 20 Ocak 2027, Ankara",
      description:
        "3 başarısızlık hikayesi dinle, doğru kişiyle eşleş. notwork sahne 20 Ocak 2027 Çarşamba günü Ankara'da. Tek kişilik 600 TL, iki kişilik 1100 TL.",
      path: "/20-ocak",
    }),
  component: () => <TicketTestPage config={eventConfig} />,
});
