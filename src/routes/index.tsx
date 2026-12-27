import { createFileRoute } from "@tanstack/react-router";
import { createSeo } from "@/lib/seo";
import { HomeLanding } from "@/components/HomeLanding";
import { heroPoster } from "@/components/HomeMotion";

export const Route = createFileRoute("/")({
  head: () => {
    const seo = createSeo({
      title: "notwork | İzmir, Ankara ve Münih Networking Geceleri",
      description:
        "notwork; İzmir, Ankara ve Münih’te başarısızlık hikâyelerinin anlatıldığı networking geceleri düzenler. Hikâye dinle, yeni insanlarla tanış, biletini al.",
      path: "/",
      keywords: [
        "İzmir network etkinliği",
        "İzmir networking event",
        "networking club İzmir",
        "Ankara networking etkinliği",
        "Türkiye networking etkinlikleri",
        "girişimcilik hikâyeleri",
        "notwork Sahne İzmir",
      ],
    });
    return {
      ...seo,
      links: [
        ...seo.links,
        { rel: "preload", as: "image", href: heroPoster, fetchPriority: "high" as const },
      ],
    };
  },
  component: HomeLanding,
});
