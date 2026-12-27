import { createFileRoute } from "@tanstack/react-router";
import { MatchDemo } from "@/components/MatchDemo";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "notwork match · interaktif demo" },
      { name: "robots", content: "noindex, nofollow" },
      {
        name: "description",
        content:
          "Kaydol, grubunu bul, tanış. Notwork Match deneyimini örnek kullanıcılarla keşfet.",
      },
    ],
  }),
  component: MatchDemo,
});
