import { createFileRoute } from "@tanstack/react-router";
import { CityNights, type CityNightsContent } from "@/components/CityNights";
import { eventStats } from "@/lib/event-stats";
import { networkingPage } from "@/lib/networking-pages";
import { createSeo } from "@/lib/seo";

const { label, path } = networkingPage("Münih");
const content: CityNightsContent = {
  place: "Münih",
  cities: ["Münih"],
  title: "münih networking etkinliği",
  intro: "Münih'te Türkçe hikayeler dinleyip yeni insanlarla tanıştığın notwork gecesi.",
  photo: {
    src: "/community/3.jpg",
    alt: "notwork gecesinde ışıkların altında sohbet eden katılımcılar",
    position: "50% 35%",
  },
  howTitle: "münih'te bir gece",
  how: [
    [
      "Gecenin dili Türkçe",
      "Sahnedeki hikayeler de salondaki sohbet de Türkçe. Münih'te yaşayıp Türkçe konuşan yeni insanlar tanımak istiyorsan yerin burası.",
    ],
    [
      "Hikaye, Match, sohbet",
      "Üç kişi başarısızlık hikayesini anlatır. Arada Match seni üç kişilik bir grupla buluşturur, gece networking ile biter.",
    ],
    [
      "12 Aralık 2026",
      `Komünchen ile birlikte Kulturhaus Milbertshofen'da buluştuk. ${eventStats["2026-12-12"].people} kişi kayıt oldu.`,
    ],
    [
      "Saat ve bilet",
      "Aralık gecesi 17.00 ile 20.00 arasındaydı, biletler 9,90 € ve 13,90 €'ydu. Yeni tarihin bilgisi duyurulunca burada olacak.",
    ],
  ],
  pastTitle: "münih'te geride kalanlar",
  questions: [
    {
      q: "Almanca bilmem gerekiyor mu?",
      a: "Hayır. Etkinlik Türkçe.",
    },
    {
      q: "Münih'e tek başıma gelsem olur mu?",
      a: "Olur. Match, ne aradığına göre seni konuşacağın kişilerle buluşturur.",
    },
    {
      q: "Almanya'da başka şehirde var mı?",
      a: "Şu ana kadar Almanya'da yalnızca Münih'te buluştuk.",
    },
  ],
};

export const Route = createFileRoute("/munih-networking-etkinligi")({
  head: () =>
    createSeo({
      title: "Münih Networking Etkinliği: Türkçe Geceler | notwork",
      description:
        "Münih'te Türkçe networking etkinliği: notwork gecesinde başarısızlık hikayeleri dinle, Match ile yeni insanlarla tanış. Son buluşma ve yeni tarihler burada.",
      path,
      image: `https://notwork.me${content.photo.src}`,
      imageAlt: content.photo.alt,
      keywords: ["Münih networking etkinliği", label, "Münih Türkçe etkinlik"],
      breadcrumb: [
        ["Etkinlikler", "/etkinlikler"],
        [label, path],
      ],
    }),
  component: () => <CityNights content={content} />,
});
