import { createFileRoute } from "@tanstack/react-router";
import { TicketLab } from "@/components/TicketLab";
import { createNoIndexSeo } from "@/lib/seo";

// Demo only: the January ticket page with ideas to test. Nothing is sold or measured here.
export const Route = createFileRoute("/bilet-testi")({
  head: () =>
    createNoIndexSeo({
      title: "Bilet sayfası testi | notwork",
      description: "notwork bilet sayfası için denenecek fikirler.",
      path: "/bilet-testi",
    }),
  component: TicketLab,
});
