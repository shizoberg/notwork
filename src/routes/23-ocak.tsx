import { createFileRoute } from "@tanstack/react-router";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
import { kulisStory } from "@/components/NightStory";
import { biletimgoTickets } from "@/lib/biletimgo-tickets";
import { interviewSlide } from "@/lib/interview-slide";
import { createSeo } from "@/lib/seo";
import { ticketPageStructuredData } from "@/lib/structured-data";
import { eventConfig as sahne } from "./22-kasim";

// Photos from earlier notwork nights.
const stagePhotos = [
  { n: 2, label: "tanışma", alt: "Bar masasında telefonlarına bakıp gülen üç kişi" },
  { n: 8, label: "sahne", alt: "Sahnede sohbet eden iki kişi" },
  { n: 19, label: "sohbet", alt: "Ayakta sohbet eden üç kişi" },
  { n: 26, label: "salon", alt: "Salonda oturan katılımcılar" },
  { n: 25, label: "hep birlikte", alt: "Gecenin sonunda hep birlikte çekilen fotoğraf" },
];

const stageSlides = stagePhotos.map(({ n, label, alt }) => ({
  src: `/community/${n}.jpg`,
  label,
  alt,
  // Phones show a wide crop: keep the faces in it. The crowd photos have them low.
  position: n >= 25 ? "50% 85%" : "50% 18%",
  hideCaption: true,
  corner: "İşte yaşananı isimsiz konuşuyoruz",
}));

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
    stageSlides[0],
    {
      src: "/gece/kulis.jpg",
      label: "o akşam",
      alt: "Çizim: Seyirci telefonuna yaşadığını isimsiz yazıyor, sahnede konuk uzman ve İrem oturuyor, ekranda yaşadığını yaz, sahnede konuşalım yazıyor",
      hideCaption: true,
    },
    ...stageSlides.slice(1),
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
  night: undefined,
  nightDemo: undefined,
  story: kulisStory,
  ticketGift: undefined,
  ticketUrl: "https://www.biletimgo.com/etkinlik/notwork-kulis-izmir-23-ocak-35895",
  waitlist: undefined,
  flow: [],
};

const description =
  "İşte yaşadığın mobbingi isimsiz yaz, sahnede birlikte değerlendirelim. Psikolog veya avukat yorumuyla notwork kulis, 23 Ocak 2027'de İzmir Sosyal Sahne'de.";

export const Route = createFileRoute("/23-ocak")({
  head: () =>
    createSeo({
      title: "23 Ocak İzmir Etkinliği: Mobbing Hikayeleri | notwork kulis",
      description,
      path: "/23-ocak",
      breadcrumb: [
        ["Etkinlikler", "/etkinlikler"],
        ["notwork kulis · 23 Ocak 2027", "/23-ocak"],
      ],
      structuredData: ticketPageStructuredData(eventConfig, "/23-ocak", description),
    }),
  component: () => <EventProductPage config={eventConfig} />,
});
