import { createFileRoute } from "@tanstack/react-router";
import { DefinedDeck } from "@/components/DefinedDeck";
import { createSeo } from "@/lib/seo";

/** A proposal for one brand: opened with its link only, not listed on /sunumlar. */
export const Route = createFileRoute("/sunum_/defined")({
  head: () =>
    createSeo({
      title: "defined × notwork",
      description: "defined kahve için notwork ortaklık önerisi.",
      path: "/sunum/defined",
      robots: "noindex, nofollow",
    }),
  component: DefinedDeck,
});
