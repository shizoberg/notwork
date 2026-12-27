import { createFileRoute } from "@tanstack/react-router";
import { LaunchAdminPanel } from "@/components/launch-space/LaunchAdminPanel";
import { decemberExperiences } from "@/lib/experience-events";
import { ExperienceContext } from "@/lib/event-experience";
const event = decemberExperiences[2];
export const Route = createFileRoute("/notwork-izmir")({
  head: () => ({ meta: [{ title: event.title }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <ExperienceContext.Provider value={event}><LaunchAdminPanel /></ExperienceContext.Provider>,
});
