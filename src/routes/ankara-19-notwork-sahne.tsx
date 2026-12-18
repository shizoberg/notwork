import { createFileRoute } from "@tanstack/react-router";
import { ExperienceWordcloudStage } from "@/components/launch-space/ExperienceWordcloud";
import { experienceBySlug } from "@/lib/experience-events";

const event = experienceBySlug("19-aralik-ankara-2026");
export const Route = createFileRoute("/ankara-19-notwork-sahne")({
  head: () => ({ meta: [{ title: event.title }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <ExperienceWordcloudStage event={event.event} path={event.stage} />,
});
