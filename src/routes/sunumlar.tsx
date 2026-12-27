import { createFileRoute } from "@tanstack/react-router";
import { DeckIndex } from "@/components/DeckIndex";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/sunumlar")({
  head: () =>
    createSeo({
      title: "notwork sunumları",
      description:
        "Konuşmacılar, katılımcılar, etkinlik düzenleyenler ve markalar için notwork sunumları.",
      path: "/sunumlar",
    }),
  component: DeckIndex,
});
