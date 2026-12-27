import { createFileRoute } from "@tanstack/react-router";
import { CityNights, type CityNightsContent } from "@/components/CityNights";
import { networkingPage } from "@/lib/networking-pages";
import { createSeo } from "@/lib/seo";

const { label, path } = networkingPage("İzmir");
const content: CityNightsContent = {
  place: "İzmir",
  cities: ["İzmir"],
  title: "izmir networking etkinliği",
  intro: "Hikaye dinlediğin, sonra aynı odada yeni insanlarla tanıştığın geceler.",
  photo: {
    src: "/community/26.jpg",
    alt: "İzmir'deki notwork gecesinde salonu dolduran katılımcılar",
  },
  howTitle: "gece nasıl geçiyor?",
  how: [
    [
      "Önce hikayeler",
      "Sahne gecelerinde üç kişi, onar dakikada olmamış bir işini ve ondan ne öğrendiğini anlatır. Konular kariyer, ilişki ve macera.",
    ],
    [
      "Sonra tanışma",
      "Telefonundan ne aradığını ve neye yardım edebileceğini yazarsın. Match sana uygun kişileri bulur, sohbete o grupla başlarsın.",
    ],
    [
      "Her gece aynı değil",
      "notwork sahne hikaye ağırlıklı. notwork fast beş kişilik masalarda geçer. notwork kulis'te iş hayatında yaşananları uzmanla konuşuruz.",
    ],
    [
      "Nerede buluşuyoruz?",
      "İzmir'de Rene Lokal, Sosyal Sahne, Köşk Alsancak, Mahal Bomonti ve İstinyeArt'ta buluştuk. Her gecenin adresi kendi sayfasında yazar.",
    ],
  ],
  pastTitle: "izmir'de geride kalanlar",
  questions: [
    {
      q: "Tek başıma gelebilir miyim?",
      a: "Evet. Tek kişilik bilet var, Match de konuşacağın kişileri bulur.",
    },
    {
      q: "Girişimci olmam gerekiyor mu?",
      a: "Hayır. Bileti olan herkes gelebilir. Etkinlikler 18 yaş ve üzeri için.",
    },
  ],
};

export const Route = createFileRoute("/izmir-networking-etkinligi")({
  head: () =>
    createSeo({
      title: "İzmir Networking Etkinliği: Tarihler ve Biletler | notwork",
      description:
        "İzmir'de networking etkinliği mi arıyorsun? notwork gecelerinin sıradaki tarihleri, mekanları ve bilet fiyatları burada. Hikaye dinle, yeni insanlarla tanış.",
      path,
      image: `https://notwork.me${content.photo.src}`,
      imageAlt: content.photo.alt,
      keywords: ["İzmir networking etkinliği", label],
      breadcrumb: [
        ["Etkinlikler", "/etkinlikler"],
        [label, path],
      ],
    }),
  component: () => <CityNights content={content} />,
});
