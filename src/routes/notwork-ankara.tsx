import { createFileRoute } from "@tanstack/react-router";
import { LaunchAdminPanel } from "@/components/launch-space/LaunchAdminPanel";
import { decemberExperiences } from "@/lib/experience-events";
import { ExperienceContext } from "@/lib/event-experience";
const event = decemberExperiences[1];
export const Route = createFileRoute("/notwork-ankara")({
  head: () => ({ meta: [{ title: event.title }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <ExperienceContext.Provider value={event}><LaunchAdminPanel /></ExperienceContext.Provider>,
});
