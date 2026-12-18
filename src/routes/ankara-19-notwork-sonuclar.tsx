import { createFileRoute } from "@tanstack/react-router";
import { ExperienceWordcloudStage } from "@/components/launch-space/ExperienceWordcloud";
import { experienceBySlug } from "@/lib/experience-events";

// Same live Wordcloud stage the other events use on their screens.
const event = experienceBySlug("19-aralik-ankara-2026");
export const Route = createFileRoute("/ankara-19-notwork-sonuclar")({
  head: () => ({ meta: [{ title: `${event.title} · Anket sonuçları` }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <ExperienceWordcloudStage event={event.event} path="/ankara-19-notwork-sonuclar" />,
});
