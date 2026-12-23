import { createFileRoute } from "@tanstack/react-router";
import { germanySeo } from "@/components/germany/GermanySite";
import { AboutNotwork } from "@/components/AboutNotwork";

export const Route = createFileRoute("/de/ueber-notwork")({
  head: () => germanySeo("/de/ueber-notwork", "Was ist notwork?", "Was ist notwork? bei notwork."),
  component: () => <AboutNotwork language="de" />,
});
