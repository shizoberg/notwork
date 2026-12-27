import { createFileRoute } from "@tanstack/react-router";
import { NetworkingExperience } from "@/components/NetworkingExperience";

export const Route = createFileRoute("/en/networking")({
  head: () => ({
    meta: [{ title: "Networking | notwork" }, { name: "robots", content: "noindex" }],
  }),
  component: () => <NetworkingExperience english />,
});
