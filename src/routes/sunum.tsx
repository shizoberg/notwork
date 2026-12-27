import { createFileRoute } from "@tanstack/react-router";
import { Deck } from "@/components/Deck";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/sunum")({
  head: () =>
    createSeo({
      title: "notwork sunumu | sahne, fast, kulis ve uygulama",
      description:
        "notwork gecelerini deneyerek tanı: sahne, fast ve kulis nasıl geçer, uygulama ne yapar, hangi ay hangi şehirdeyiz?",
      path: "/sunum",
      keywords: ["notwork sunum", "networking etkinliği formatları", "İzmir Ankara networking"],
    }),
  component: Deck,
});
