import { createFileRoute } from "@tanstack/react-router";
import { LaunchSpace } from "@/components/launch-space/LaunchSpace";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/launch-space")({
  head: () =>
    createNoIndexSeo({
      title: "launchspace · nodes by notwork",
      description: "14 Kasım Launchspace etkinlik deneyimi",
      path: "/launch-space",
    }),
  component: LaunchSpace,
});
