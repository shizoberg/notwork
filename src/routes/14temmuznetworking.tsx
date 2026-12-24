import { createFileRoute } from "@tanstack/react-router";
import { NetworkingExperience } from "@/routes/networking";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/14temmuznetworking")({
  head: () =>
    createNoIndexSeo({
      title: "14 Temmuz İzmir Networking Ağı | notwork",
      description:
        "14 Temmuz notwork İzmir etkinliğine özel networking ağında katılımcıları keşfet, yeteneklerini paylaş ve network club bağlantılarını büyüt.",
      path: "/14temmuznetworking",
    }),
  component: JulyNetworkingRoute,
});

function JulyNetworkingRoute() {
  return <NetworkingExperience variant="july14" />;
}
