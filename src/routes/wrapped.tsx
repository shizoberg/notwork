import { createFileRoute } from "@tanstack/react-router";
import { WrappedStory } from "@/components/Wrapped";
import { createSeo } from "@/lib/seo";
import { sharePicture } from "@/lib/share-card";

export const Route = createFileRoute("/wrapped")({
  head: () =>
    createSeo({
      title: "notwork wrapped 2026",
      description: "Bu yıl nerelerde buluştuk, sen hangi gecelere geldin? Yılını izle.",
      path: "/wrapped",
      image: `https://notwork.me${sharePicture("wrapped", "2026")}`,
      imageAlt: "notwork wrapped 2026",
      imageSize: [1200, 630],
    }),
  component: WrappedStory,
});
