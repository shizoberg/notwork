import { createFileRoute } from "@tanstack/react-router";
import { ExperienceWordcloudStage } from "@/components/launch-space/ExperienceWordcloud";
import { decemberExperiences } from "@/lib/experience-events";

const event = decemberExperiences[1];
export const Route = createFileRoute("/14-aralik-sahne")({
  head: () => ({ meta: [{ title: event.title }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <ExperienceWordcloudStage event={event.event} path={event.stage} />,
});
