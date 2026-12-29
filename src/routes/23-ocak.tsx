import { createFileRoute } from "@tanstack/react-router";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
import { biletimgoTickets } from "@/lib/biletimgo-tickets";
import { fixedEventPhotos, pickEventPhotos, ticketGallery } from "@/lib/event-photos";
import { interviewSlide } from "@/lib/interview-slide";
import { nightBreadcrumb } from "@/lib/networking-pages";
import { createSeo } from "@/lib/seo";
import { ticketPageStructuredData } from "@/lib/structured-data";
import { eventConfig as sahne } from "./22-kasim";

const slides = {
  opener: "22" as const,
  corner: "Hikayeler gerçek, isimler gizli.",
  drawing: {
    src: "/gece/kulis-gecesi.jpg",
    label: "kulis akışı",
    alt: "notwork kulis akışı: Hikayeni isimsiz paylaşırsın, hikayen okunur uzman konuk yorumlar, komik sorularla mikrofon sana uzatılır, Match ile sohbet devam eder",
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
  titleSubtitle: "Yan Hak Olarak: Akıl Sağlığı",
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
    "Hikayeler gerçek, isimler gizli. İş hayatında yaşadığımız ama konuşamadığımız ne varsa Kulis’te konuşuyoruz. Sen yazıyorsun, uzmanlar yorumluyor.",
  descriptionContent: (
    <>
      <strong className="font-semibold text-foreground">Hikayeler gerçek, isimler gizli.</strong> İş
      hayatında yaşadığımız ama konuşamadığımız ne varsa Kulis’te konuşuyoruz. Sen yazıyorsun,
      uzmanlar yorumluyor.
    </>
  ),
  tags: [],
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
  story: "kulis",
  ticketGift: undefined,
  ticketUrl: "https://www.biletimgo.com/etkinlik/notwork-kulis-izmir-23-ocak-35895",
  waitlist: undefined,
  flow: [],
};

const description =
  "İş hayatında yaşadığımız ama konuşamadığımız ne varsa notwork kulis'te konuşuyoruz. Hikayeler gerçek, isimler gizli. 23 Ocak 2027, İzmir Sosyal Sahne.";

export const Route = createFileRoute("/23-ocak")({
  // Picked on the server, so every visit opens with other photos.
  loader: () => pickEventPhotos(),
  staleTime: Infinity,
  head: () =>
    createSeo({
      title: "23 Ocak İzmir Etkinliği: Yan Hak Olarak Akıl Sağlığı | notwork kulis",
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
