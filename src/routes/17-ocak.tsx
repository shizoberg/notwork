import { createFileRoute } from "@tanstack/react-router";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
import { sahneStory } from "@/components/NightStory";
import { biletimgoTickets } from "@/lib/biletimgo-tickets";
import { fixedEventPhotos, pickEventPhotos, ticketGallery } from "@/lib/event-photos";
import { interviewSlide } from "@/lib/interview-slide";
import { createSeo } from "@/lib/seo";
import { ticketPageStructuredData } from "@/lib/structured-data";
import { eventConfig as sahne } from "./22-kasim";

const slides = {
  corner: "Olmayan işleri konuşup tanışıyoruz",
  drawing: {
    src: "/gece/sahne.jpg",
    label: "o akşam",
    alt: "Çizim: Seyircinin telefonunda gecenin akışı açık, salondan bir el mikrofon tutuyor, sahnede üç kişi başarısız kariyer hikayelerini anlatıyor",
    hideCaption: true,
  },
  interview: interviewSlide(
    1,
    "Röportaj: Bir katılımcı başarısızlık hikayelerini dinledikten sonra konuşuyor",
  ),
};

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
    "Başarısız kariyer hikayeleri, yarım kalan maceralar, hayatta yapamadıklarımız. Rahatça konuşup tanışıyoruz, mikrofonu sana da uzatıyoruz.",
  descriptionContent: undefined,
  tags: ["Başarısızlık hikayeleri", "İlham verici"],
  gallery: ticketGallery(fixedEventPhotos, slides),
  tickets: biletimgoTickets({
    slug: "notwork-sahne-izmir-17-ocak",
    single: { price: 850, id: 81168 },
    duo: { price: 1500, id: 81172 },
  }),
  startsAt: "2027-01-17T20:00:00+03:00",
  earlyCard: true,
  interviews: true,
  night: undefined,
  nightDemo: undefined,
  story: sahneStory,
  ticketGift: undefined,
  ticketPerk: "Bir içecek dahil",
  ticketUrl: "https://www.biletimgo.com/etkinlik/notwork-sahne-izmir-17-ocak-35896",
  waitlist: undefined,
  flow: [],
};

const description =
  "3 başarısızlık hikayesi dinle, doğru kişiyle eşleş. notwork sahne 17 Ocak 2027 Pazar günü İzmir Rene Lokal'de. Tek kişilik 850 TL, iki kişilik 1500 TL, içecek dahil.";

export const Route = createFileRoute("/17-ocak")({
  // Picked on the server, so every visit opens with other photos.
  loader: () => pickEventPhotos(),
  staleTime: Infinity,
  head: () =>
    createSeo({
      title: "17 Ocak İzmir Networking Etkinliği | notwork sahne",
      description,
      path: "/17-ocak",
      breadcrumb: [
        ["Etkinlikler", "/etkinlikler"],
        ["notwork sahne · 17 Ocak 2027", "/17-ocak"],
      ],
      structuredData: ticketPageStructuredData(eventConfig, "/17-ocak", description),
    }),
  component: TicketPage,
});

function TicketPage() {
  const gallery = ticketGallery(Route.useLoaderData(), slides);
  return <EventProductPage config={{ ...eventConfig, gallery }} />;
}
