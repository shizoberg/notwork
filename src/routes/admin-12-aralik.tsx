import { createFileRoute } from "@tanstack/react-router";
import { LaunchAdminPanel } from "./adminlaunch";
import { decemberExperiences } from "@/lib/experience-events";
import { ExperienceContext } from "@/lib/event-experience";
const event = decemberExperiences[0];
export const Route = createFileRoute("/admin-12-aralik")({
  head: () => ({ meta: [{ title: event.title }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <ExperienceContext.Provider value={event}><LaunchAdminPanel /></ExperienceContext.Provider>,
});
