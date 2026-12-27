import { createFileRoute } from "@tanstack/react-router";
import { CityNights, type CityNightsContent } from "@/components/CityNights";
import { networkingPage } from "@/lib/networking-pages";
import { createSeo } from "@/lib/seo";

const { label, path } = networkingPage("Ankara");
const content: CityNightsContent = {
  place: "Ankara",
  cities: ["Ankara"],
  title: "ankara networking etkinliği",
  intro: "Sahnede olmamış işler, salonda yeni tanışmalar. notwork Ankara'da.",
  photo: {
    src: "/community/8.jpg",
    alt: "notwork sahnesinde mikrofonla sohbet eden iki kişi",
    position: "50% 30%",
  },
  howTitle: "ankara'da ne yapıyoruz?",
  how: [
    [
      "Üç başarısızlık hikayesi",
      "Ankara'da notwork sahne yapıyoruz. Üç konuşmacı sunumuyla sahneye çıkar, işlerin nerede ters gittiğini ve sonra ne değiştiğini anlatır.",
    ],
    [
      "Mikrofon salonda",
      "Sadece dinlemezsin. Sorulara telefonundan cevap verirsin, istersen mikrofonu sana uzatırız.",
    ],
    [
      "Tanışmak için Match",
      "Kimseyi tanımadan gelsen de olur. Ne aradığını yazarsın, Match seni konuşacak bir şeyin olan insanlarla aynı gruba koyar.",
    ],
    [
      "Batıkent ve Atılım Üniversitesi",
      "14 Aralık 2026'da öğleden sonra Atılım Üniversitesi'nde buluştuk. 20 Ocak 2027 gecesi Batıkent'te, El Paso'da. Harita, etkinliğin kendi sayfasında.",
    ],
  ],
  pastTitle: "ankara'da geride kalanlar",
  questions: [
    {
      q: "Ankara'daki etkinliğe tek başıma gelebilir miyim?",
      a: "Evet. Tek kişilik bilet var. İki kişi gelecekseniz iki kişilik bilet daha uygun.",
    },
    {
      q: "Kimler katılabilir?",
      a: "18 yaşını dolduran herkes. Girişimci olman ya da belli bir sektörde çalışman gerekmiyor.",
    },
    {
      q: "Ankara'da sahneye çıkabilir miyim?",
      a: "Evet. Menüdeki Sahneye çık sayfasından hikayeni gönder, sana WhatsApp'tan dönelim.",
    },
  ],
};

export const Route = createFileRoute("/ankara-networking-etkinligi")({
  head: () =>
    createSeo({
      title: "Ankara Networking Etkinliği: Tarihler ve Biletler | notwork",
      description:
        "Ankara networking etkinlikleri: notwork sahne gecelerinin tarihi, mekanı ve bilet fiyatı. Üç başarısızlık hikayesi dinle, Match ile yeni insanlarla tanış.",
      path,
      image: `https://notwork.me${content.photo.src}`,
      imageAlt: content.photo.alt,
      keywords: ["Ankara networking etkinliği", label, "Ankara network etkinliği"],
      breadcrumb: [
        ["Etkinlikler", "/etkinlikler"],
        [label, path],
      ],
    }),
  component: () => <CityNights content={content} />,
});
