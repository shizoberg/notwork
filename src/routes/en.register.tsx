import { createFileRoute, redirect } from "@tanstack/react-router";

// Member registration is switched off; old links go to the homepage.
export const Route = createFileRoute("/en/register")({
  beforeLoad: () => {
    throw redirect({ to: "/en", replace: true });
  },
});
