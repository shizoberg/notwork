import { createFileRoute } from "@tanstack/react-router";
import { AboutNotwork } from "@/components/AboutNotwork";

export const Route = createFileRoute("/en/about")({
  head: () => ({ meta: [{ title: "About notwork | notwork" }] }),
  component: () => <AboutNotwork language="en" />,
});
