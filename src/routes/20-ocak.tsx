import { createFileRoute } from "@tanstack/react-router";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
import { sahneStory } from "@/components/NightStory";
import { biletimgoTickets } from "@/lib/biletimgo-tickets";
import { interviewSlide } from "@/lib/interview-slide";
import { createSeo } from "@/lib/seo";
import { ticketPageStructuredData } from "@/lib/structured-data";
import { eventConfig as sahne } from "./22-kasim";

const photos = [
  { n: 9, label: "karşılama", alt: "Karşılama masasında gülen katılımcılar" },
  { n: 14, label: "sahne", alt: "Sahnede hikayesini anlatan konuşmacı" },
  { n: 18, label: "sohbet", alt: "Sohbet eden iki kişi, birinin elinde fotoğraf makinesi" },
  { n: 17, label: "masa", alt: "Masada gülümseyen iki katılımcı" },
  { n: 25, label: "hep birlikte", alt: "Gecenin sonunda hep birlikte çekilen fotoğraf" },
];

const slides = photos.map(({ n, label, alt }) => ({
  src: `/community/${n}.jpg`,
  label,
  alt,
  // Phones show a wide crop: keep the faces in it. The crowd photos have them low.
  position: n >= 25 ? "50% 85%" : "50% 18%",
  hideCaption: true,
  corner: "Olmayan işleri konuşup tanışıyoruz",
}));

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
    "Başarısız kariyer hikayeleri, yarım kalan maceralar, hayatta yapamadıklarımız. Rahatça konuşup tanışıyoruz, mikrofonu sana da uzatıyoruz.",
  descriptionContent: undefined,
  tags: ["Başarısızlık hikayeleri", "İlham verici"],
  gallery: [
    slides[0],
    {
      src: "/gece/sahne.jpg",
      label: "o akşam",
      alt: "Çizim: Seyircinin telefonunda gecenin akışı açık, salondan bir el mikrofon tutuyor, sahnede üç kişi başarısız kariyer hikayelerini anlatıyor",
      hideCaption: true,
    },
    ...slides.slice(1),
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
  night: undefined,
  nightDemo: undefined,
  story: sahneStory,
  ticketGift: undefined,
  ticketUrl: "https://www.biletimgo.com/etkinlik/notwork-sahne-ankara-20-ocak-35894",
  waitlist: undefined,
  flow: [],
};

const description =
  "3 başarısızlık hikayesi dinle, doğru kişiyle eşleş. notwork sahne 20 Ocak 2027 Çarşamba günü Ankara'da. Tek kişilik 600 TL, iki kişilik 1100 TL.";

export const Route = createFileRoute("/20-ocak")({
  head: () =>
    createSeo({
      title: "20 Ocak Ankara Networking Etkinliği | notwork sahne",
      description,
      path: "/20-ocak",
      breadcrumb: [
        ["Etkinlikler", "/etkinlikler"],
        ["notwork sahne · 20 Ocak 2027", "/20-ocak"],
      ],
      structuredData: ticketPageStructuredData(eventConfig, "/20-ocak", description),
    }),
  component: () => <EventProductPage config={eventConfig} />,
});
