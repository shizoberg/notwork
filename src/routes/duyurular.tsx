import { createFileRoute } from "@tanstack/react-router";
import { AnnouncementPreferences } from "@/components/AnnouncementPreferences";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/duyurular")({
  head: () =>
    createSeo({
      title: "Duyuru tercihleri | notwork",
      description: "notwork etkinlik ve topluluk duyuruları için e-posta tercihini paylaş.",
      path: "/duyurular",
    }),
  component: AnnouncementPreferences,
});
