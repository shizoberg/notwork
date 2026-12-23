import { createFileRoute } from "@tanstack/react-router";
import { AboutNotwork } from "@/components/AboutNotwork";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/notwork-nedir")({
  head: () =>
    createSeo({
      title: "notwork nedir? | Network Platformu",
      description:
        "notwork; gerçek hikâyeleri, etkinlikleri ve networking teknolojilerini bir araya getirerek doğru insanların tanışmasını sağlayan İzmir merkezli network platformudur.",
      path: "/notwork-nedir",
      keywords: [
        "notwork nedir",
        "network topluluğu",
        "networking platformu",
        "İzmir networking etkinliği",
      ],
    }),
  component: () => <AboutNotwork language="tr" />,
});
