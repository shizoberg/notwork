import { createFileRoute } from "@tanstack/react-router";
import { LaunchSpace } from "@/components/launch-space/LaunchSpace";
import { experienceBySlug } from "@/lib/experience-events";
import { ExperienceContext } from "@/lib/event-experience";
const event = experienceBySlug("19-aralik-ankara-2026");
export const Route = createFileRoute("/ankara-19-notwork")({
  head: () => ({ meta: [{ title: event.title }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <ExperienceContext.Provider value={event}><LaunchSpace /></ExperienceContext.Provider>,
});
