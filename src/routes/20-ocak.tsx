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
  time: "Saat yakında",
  venue: "Mekan yakında",
  venueUrl: undefined,
  venueAddress: undefined,
  venuePending: true,
  city: "Ankara",
  capacityLabel: "Ankara",
  description:
    "Başarısızlık hikayelerini sahneden dinle, Match ile yeni insanlarla tanış. Mekan ve saat açıklanınca burada olacak.",
  descriptionContent: undefined,
  gallery: photos.map(({ n, label, alt }) => ({
    src: `/community/${n}.jpg`,
    label,
    alt,
    hideSubtitle: n !== 8,
  })),
  tickets: [
    { id: "single", name: "Tek kişilik", note: "", price: 600 },
    {
      id: "duo",
      name: "İki kişilik",
      note: "Birlikte gel, kişi başı 550 TL",
      price: 1100,
      badge: "100 TL avantaj",
    },
  ],
  ticketGift: undefined,
  // Replace with ticketUrl once the Ankara sales page exists.
  ticketUrl: undefined,
  waitlist: {
    url: "https://chat.whatsapp.com/CT7X148PDrXLOvcU6BDgVD",
    label: "Satış açılınca haber ver",
    heading: "Biletler",
  },
  flowDescription: "Konuşmacılar ve saatler netleşince güncellenecek.",
};

export const Route = createFileRoute("/20-ocak")({
  head: () =>
    createSeo({
      title: "notwork sahne · 20 Ocak 2027, Ankara",
      description:
        "notwork sahne 20 Ocak 2027 Çarşamba günü Ankara'da. Tek kişilik 600 TL, iki kişilik 1100 TL.",
      path: "/20-ocak",
    }),
  component: () => <EventProductPage config={eventConfig} />,
});
