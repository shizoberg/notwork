import { createFileRoute } from "@tanstack/react-router";
import { LaunchAdminPanel } from "@/components/launch-space/LaunchAdminPanel";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/adminlaunch")({
  head: () =>
    createNoIndexSeo({
      title: "launchspace · organizatör",
      description: "Yerel etkinlik kontrolü",
      path: "/adminlaunch",
    }),
  component: LaunchAdminPanel,
});
