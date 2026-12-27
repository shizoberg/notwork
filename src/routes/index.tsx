import { createFileRoute } from "@tanstack/react-router";
import { createSeo } from "@/lib/seo";
import { HomeLanding } from "@/components/HomeLanding";
import { heroPoster } from "@/components/HomeMotion";

export const Route = createFileRoute("/")({
  head: () => {
    const seo = createSeo({
      title: "notwork | İzmir ve Ankara Networking Geceleri",
      description:
        "notwork, İzmir ve Ankara’da başarısızlık hikâyelerinin anlatıldığı bir network club. Gerçek deneyimleri dinle, yeni insanlarla tanış, sıradaki geceye biletini al.",
      path: "/",
      keywords: [
        "İzmir network etkinliği",
        "İzmir networking event",
        "networking club İzmir",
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
