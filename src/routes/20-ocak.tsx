import { createFileRoute } from "@tanstack/react-router";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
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
  time: "20.00",
  venue: "El Paso Batıkent",
  venueUrl: "https://maps.app.goo.gl/t4Tpvwr1MRceYEKd7?g_st=iw",
  venueAddress: undefined,
  venuePending: false,
  city: "Ankara",
  capacityLabel: "Ankara",
  description:
    "notwork sahne, başarısızlık hikayelerinin anlatıldığı gece. 3 hikaye dinle, network beklentini yaz, doğru kişiyle eşleş.",
  descriptionContent: undefined,
  tags: ["Başarısızlık hikayeleri", "İlham verici"],
  gallery: photos.map(({ n, label, alt }) => ({
    src: `/community/${n}.jpg`,
    label,
    alt,
    hideSubtitle: n !== 8,
  })),
  tickets: [
    {
      id: "single",
      name: "Tek kişilik",
      note: "Tek gel, ilham al, yeni iş veya arkadaşlık bağlantıları edin",
      price: 600,
    },
    {
      id: "duo",
      name: "İki kişilik",
      note: "Birlikte gel, kişi başı 550 TL",
      price: 1100,
      badge: "100 TL avantaj",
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
  component: () => <EventProductPage config={eventConfig} />,
});
