import { createFileRoute } from "@tanstack/react-router";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
import { kulisStory } from "@/components/NightStory";
import { biletimgoTickets } from "@/lib/biletimgo-tickets";
import { fixedEventPhotos, pickEventPhotos, ticketGallery } from "@/lib/event-photos";
import { interviewSlide } from "@/lib/interview-slide";
import { nightBreadcrumb } from "@/lib/networking-pages";
import { createSeo } from "@/lib/seo";
import { ticketPageStructuredData } from "@/lib/structured-data";
import { eventConfig as sahne } from "./22-kasim";

const slides = {
  opener: "22" as const,
  corner: "İşte yaşananı isimsiz konuşuyoruz",
  drawing: {
    src: "/gece/kulis-akisi.jpg",
    label: "kulis akışı",
    alt: "notwork kulis akışı: Yaşadığını isimsiz yaz, İrem okur uzman yorumlar, komik sorularla gülme arası, Match ile yeni insanlar",
    hideCaption: true,
  },
  interview: interviewSlide(
    2,
    "Röportaj: Etkinlikte yeni insanlarla tanışan bir katılımcı anlatıyor",
  ),
};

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
  gallery: ticketGallery(fixedEventPhotos, slides),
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
  // Picked on the server, so every visit opens with other photos.
  loader: () => pickEventPhotos(),
  staleTime: Infinity,
  head: () =>
    createSeo({
      title: "23 Ocak İzmir Etkinliği: Mobbing Hikayeleri | notwork kulis",
      description,
      path: "/23-ocak",
      breadcrumb: nightBreadcrumb("İzmir", "notwork kulis · 23 Ocak 2027", "/23-ocak"),
      structuredData: ticketPageStructuredData(eventConfig, "/23-ocak", description),
    }),
  component: TicketPage,
});

function TicketPage() {
  const gallery = ticketGallery(Route.useLoaderData(), slides);
  return <EventProductPage config={{ ...eventConfig, gallery }} />;
}
