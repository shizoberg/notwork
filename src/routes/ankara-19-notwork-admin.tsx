import { createFileRoute } from "@tanstack/react-router";
import { LaunchAdminPanel } from "@/components/launch-space/LaunchAdminPanel";
import { experienceBySlug } from "@/lib/experience-events";
import { ExperienceContext } from "@/lib/event-experience";
const event = experienceBySlug("19-aralik-ankara-2026");
export const Route = createFileRoute("/ankara-19-notwork-admin")({
  head: () => ({ meta: [{ title: event.title }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <ExperienceContext.Provider value={event}><LaunchAdminPanel /></ExperienceContext.Provider>,
});
