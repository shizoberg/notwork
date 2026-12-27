import { createFileRoute } from "@tanstack/react-router";
import { IzmirNights } from "@/components/IzmirNights";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/izmir-networking-etkinligi")({
  head: () =>
    createSeo({
      title: "İzmir Networking Etkinliği: Tarihler ve Biletler | notwork",
      description:
        "İzmir'de networking etkinliği mi arıyorsun? notwork gecelerinin sıradaki tarihleri, mekanları ve bilet fiyatları burada. Hikaye dinle, yeni insanlarla tanış.",
      path: "/izmir-networking-etkinligi",
      image: "https://notwork.me/community/26.jpg",
      imageAlt: "İzmir'deki notwork gecesinde salonu dolduran katılımcılar",
      keywords: ["İzmir networking etkinliği", "İzmir networking etkinlikleri"],
      breadcrumb: [
        ["Etkinlikler", "/etkinlikler"],
        ["İzmir networking etkinliği", "/izmir-networking-etkinligi"],
      ],
    }),
  component: IzmirNights,
});
