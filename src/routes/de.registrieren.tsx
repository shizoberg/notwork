import { createFileRoute, redirect } from "@tanstack/react-router";

// Member registration is switched off; old links go to the homepage.
export const Route = createFileRoute("/de/registrieren")({
  beforeLoad: () => {
    throw redirect({ to: "/de", replace: true });
  },
});
