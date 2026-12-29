import { createFileRoute } from "@tanstack/react-router";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
import { biletimgoTickets } from "@/lib/biletimgo-tickets";
import { fixedEventPhotos, pickEventPhotos, ticketGallery } from "@/lib/event-photos";
import { interviewSlide } from "@/lib/interview-slide";
import { nightBreadcrumb } from "@/lib/networking-pages";
import { sahneVideoSlide } from "@/lib/sahne-video";
import { createSeo } from "@/lib/seo";
import { ticketPageStructuredData } from "@/lib/structured-data";
import { eventConfig as sahne } from "./22-kasim";

const slides = {
  opener: "8" as const,
  corner: "Olmayan işleri konuşup tanışıyoruz",
  drawing: {
    src: "/gece/sahne-akisi.jpg",
    label: "sahne akışı",
    alt: "notwork sahne akışı: 3 başarısız kariyer hikayesi, istersen mikrofon sende, Match grubunu bulur, yeni insanlarla sohbet",
    hideCaption: true,
  },
  video: sahneVideoSlide,
  interview: interviewSlide(
    1,
    "Röportaj: Bir katılımcı başarısızlık hikayelerini dinledikten sonra konuşuyor",
  ),
};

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
    "3 başarısızlık hikayesi, yani yapamadıklarımızı konuşuyoruz. Sistemimizle network eşleşmeleri yapıyoruz ve mikrofonu size uzatıyoruz.",
  descriptionContent: undefined,
  tags: ["Başarısızlık hikayeleri", "İlham verici"],
  gallery: ticketGallery(fixedEventPhotos, slides),
  tickets: biletimgoTickets({
    slug: "notwork-sahne-ankara-20-ocak",
    single: { price: 600, id: 81170 },
    duo: { price: 1100, id: 81173 },
  }),
  startsAt: "2027-01-20T20:00:00+03:00",
  earlyCard: true,
  interviews: true,
  night: undefined,
  nightDemo: undefined,
  story: "sahne",
  ticketGift: undefined,
  ticketUrl: "https://www.biletimgo.com/etkinlik/notwork-sahne-ankara-20-ocak-35894",
  waitlist: undefined,
  flow: [],
};

const description =
  "3 başarısızlık hikayesi dinle, doğru kişiyle eşleş. notwork sahne 20 Ocak 2027 Çarşamba günü Ankara'da. Tek kişilik 600 TL, iki kişilik 1100 TL.";

export const Route = createFileRoute("/20-ocak")({
  // Picked on the server, so every visit opens with other photos.
  loader: () => pickEventPhotos(),
  staleTime: Infinity,
  head: () =>
    createSeo({
      title: "20 Ocak Ankara Networking Etkinliği | notwork sahne",
      description,
      path: "/20-ocak",
      breadcrumb: nightBreadcrumb("Ankara", "notwork sahne · 20 Ocak 2027", "/20-ocak"),
      structuredData: ticketPageStructuredData(eventConfig, "/20-ocak", description),
    }),
  component: TicketPage,
});

function TicketPage() {
  const gallery = ticketGallery(Route.useLoaderData(), slides);
  return <EventProductPage config={{ ...eventConfig, gallery }} />;
}
