import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { turkishPathFor } from "@/lib/retired-languages";

export const Route = createFileRoute("/en")({
  beforeLoad: ({ location }) => {
    const href = turkishPathFor(location.pathname);
    if (href) throw redirect({ href });
  },
  component: Outlet,
});
