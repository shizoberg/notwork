import { createFileRoute } from "@tanstack/react-router";
import { NetworkingExperience } from "@/components/NetworkingExperience";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/networking")({
  head: () =>
    createNoIndexSeo({
      title: "İzmir Networking Ağı | notwork Network Club",
      description:
        "notwork İzmir networking ağına katıl; yeteneklerini ve aradığın bağlantıları paylaş, network club topluluğunda doğru insanlarla tanış.",
      path: "/networking",
    }),
  component: () => <NetworkingExperience />,
});
