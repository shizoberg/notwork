import { createFileRoute } from "@tanstack/react-router";
import { DefinedDeck } from "@/components/DefinedDeck";
import { createSeo } from "@/lib/seo";

/** A proposal for one brand: opened with its link only, not listed on /sunumlar. */
export const Route = createFileRoute("/defined")({
  head: () =>
    createSeo({
      title: "defined × notwork",
      description:
        "Bu sayfayı defined için hazırladık. Ocak gecelerinde tanışmanın kahvesi olalım.",
      path: "/defined",
      image: "https://notwork.me/defined/paylasim.jpg",
      imageAlt: "defined × notwork",
      imageSize: [1200, 630],
      robots: "noindex, nofollow",
    }),
  component: DefinedDeck,
});
