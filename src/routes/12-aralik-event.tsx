import { createFileRoute } from "@tanstack/react-router";
import { LaunchSpace } from "@/components/launch-space/LaunchSpace";
import { decemberExperiences } from "@/lib/experience-events";
import { ExperienceContext } from "@/lib/event-experience";
const event = decemberExperiences[0];
export const Route = createFileRoute("/12-aralik-event")({
  head: () => ({ meta: [{ title: event.title }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <ExperienceContext.Provider value={event}><LaunchSpace /></ExperienceContext.Provider>,
});
