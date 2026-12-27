import { createFileRoute } from "@tanstack/react-router";
import { CityNights, type CityNightsContent } from "@/components/CityNights";
import { networkingPage } from "@/lib/networking-pages";
import { createSeo } from "@/lib/seo";

const { label, path } = networkingPage("Türkiye");
const content: CityNightsContent = {
  place: "Türkiye",
  cities: ["İzmir", "Ankara"],
  title: "türkiye networking etkinlikleri",
  intro: "İzmir'de ve Ankara'da, kartvizit yerine hikayeyle başlayan networking geceleri.",
  photo: {
    src: "/community/27.jpg",
    alt: "Dolu salonda gülümseyen notwork katılımcıları",
  },
  howTitle: "hangi gece sana göre?",
  how: [
    [
      "notwork sahne: dinleyip tanışmak için",
      "Üç kişi olmamış bir işini anlatır, ardından salon birbiriyle tanışır. İzmir'de ve Ankara'da yapıyoruz.",
    ],
    [
      "notwork fast: en çok kişiyle konuşmak için",
      "Daha az sahne, daha çok sohbet. Beş kişilik masalarda derdini yazarsın, masan çözüm arar. İzmir'de yapıyoruz.",
    ],
    [
      "notwork kulis: iş hayatını konuşmak için",
      "İşte yaşadığını isimsiz yazarsın, sahnede bir uzmanla birlikte değerlendiririz. İzmir'de yapıyoruz.",
    ],
    [
      "Hepsinde ortak olan: Match",
      "Ne aradığını ve neye yardım edebileceğini telefonundan yazarsın. Match sana uygun kişileri bulur, tanışmak tesadüfe kalmaz.",
    ],
  ],
  pastTitle: "geride kalan geceler",
  questions: [
    {
      q: "notwork Türkiye'de hangi şehirlerde?",
      a: "İzmir ve Ankara'da. Türkiye dışında Münih'te de Türkçe bir gece yaptık.",
    },
    {
      q: "İstanbul'da etkinlik var mı?",
      a: "Şu an yok. Yeni bir şehir açıldığında bu sayfada ve Instagram'da duyururuz.",
    },
    {
      q: "Networking etkinliğine ilk kez geliyorum, ne yapmalıyım?",
      a: "Hazırlık gerekmiyor. Hikayeleri dinle, Match'e ne aradığını yaz. Sohbete başlayacağın kişileri o bulur.",
    },
  ],
};

export const Route = createFileRoute("/turkiye-networking-etkinlikleri")({
  head: () =>
    createSeo({
      title: "Türkiye Networking Etkinlikleri: Şehirler ve Tarihler | notwork",
      description:
        "Türkiye'deki notwork networking etkinlikleri: İzmir ve Ankara'nın sıradaki tarihleri, mekanları ve bilet fiyatları. Sana uygun geceyi seç, yeni insanlarla tanış.",
      path,
      image: `https://notwork.me${content.photo.src}`,
      imageAlt: content.photo.alt,
      keywords: [label, "Türkiye networking etkinliği", "networking etkinlikleri"],
      breadcrumb: [
        ["Etkinlikler", "/etkinlikler"],
        [label, path],
      ],
    }),
  component: () => <CityNights content={content} />,
});
