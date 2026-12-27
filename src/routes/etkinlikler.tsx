import { createFileRoute } from "@tanstack/react-router";
import { EventsCatalogPage } from "@/components/EventsCatalog";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/etkinlikler")({
  head: () =>
    createSeo({
      title: "Etkinlik Takvimi: İzmir, Ankara ve Münih | notwork",
      description:
        "notwork'ün bütün etkinlikleri tek takvimde: yaklaşan gecelerin tarihi, mekanı ve bileti, İzmir, Ankara ve Münih'teki geçmiş geceler.",
      path: "/etkinlikler",
      keywords: [
        "İzmir networking etkinlikleri",
        "İzmir network etkinliği",
        "İzmir etkinlik takvimi",
        "Ankara networking etkinlikleri",
        "Münih networking etkinlikleri",
      ],
    }),
  component: EventsCatalogPage,
});
