import { createFileRoute } from "@tanstack/react-router";
import { FiveStage } from "@/components/FiveStage";

export const Route = createFileRoute("/19-aralik-five")({
  head: () => ({ meta: [{ title: "notwork fast · Five sonuçları" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: FiveStage,
});
