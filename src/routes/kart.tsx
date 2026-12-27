import { createFileRoute } from "@tanstack/react-router";
import { CardMaker } from "@/components/CardMaker";
import { createSeo } from "@/lib/seo";
import { sharePicture } from "@/lib/share-card";

export const Route = createFileRoute("/kart")({
  head: () =>
    createSeo({
      title: "Sen gecede kimsin? | notwork kartını yap",
      description: "3 soruya cevap ver, sana uyan geceyi gör, kartını arkadaşına at.",
      path: "/kart",
      image: `https://notwork.me${sharePicture("kart", "yeni")}`,
      imageAlt: "Dört farklı notwork kartı",
      imageSize: [1200, 630],
    }),
  component: CardMaker,
});
