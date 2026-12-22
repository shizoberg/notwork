import { createFileRoute } from "@tanstack/react-router";
import { EventProductPage } from "@/components/EventProductPage";
import { createNoIndexSeo } from "@/lib/seo";
import { eventConfig } from "./22-kasim";

// Preview of the refreshed ticket page with example ticket options. Nothing is on sale here.
export const Route = createFileRoute("/demo-bilet-yeni")({
  head: () =>
    createNoIndexSeo({
      title: "Bilet sayfası önizleme",
      description: "Tasarım önizlemesi",
      path: "/demo-bilet-yeni",
    }),
  component: () => <EventProductPage config={{ ...eventConfig, ticketUrl: undefined, flow: [] }} />,
});
