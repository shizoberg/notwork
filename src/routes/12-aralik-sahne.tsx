import { createFileRoute } from "@tanstack/react-router";
import { ExperienceWordcloudStage } from "@/components/launch-space/ExperienceWordcloud";
import { decemberExperiences } from "@/lib/experience-events";

const event = decemberExperiences[0];
export const Route = createFileRoute("/12-aralik-sahne")({
  head: () => ({ meta: [{ title: event.title }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <ExperienceWordcloudStage event={event.event} path={event.stage} />,
});
