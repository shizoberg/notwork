import { createFileRoute } from "@tanstack/react-router";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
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
  time: "20.00",
  city: "İzmir",
  capacityLabel: "İzmir",
  description:
    "notwork sahne, başarısızlık hikayelerinin anlatıldığı gece. 3 hikaye dinle, network beklentini yaz, doğru kişiyle eşleş.",
  descriptionContent: undefined,
  tags: ["Başarısızlık hikayeleri", "İlham verici"],
  gallery: photos.map(({ n, label, alt }) => ({
    src: `/community/${n}.jpg`,
    label,
    alt,
    hideSubtitle: n !== 14,
  })),
  tickets: [
    {
      id: "single",
      name: "Tek kişilik",
      note: "Tek gel, ilham al, yeni iş veya arkadaşlık bağlantıları edin",
      price: 850,
    },
    {
      id: "duo",
      name: "İki kişilik",
      note: "Birlikte gel, kişi başı 750 TL",
      price: 1500,
      badge: "200 TL avantaj",
    },
  ],
  ticketGift: undefined,
  ticketPerk: "Bilete içecek dahil",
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
  component: () => <EventProductPage config={eventConfig} />,
});
