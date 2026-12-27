import { createFileRoute, redirect } from "@tanstack/react-router";

// The live directory of that evening. The event is over, so old links open its past-event page.
export const Route = createFileRoute("/14temmuznetworking")({
  beforeLoad: () => {
    throw redirect({ to: "/14temmuz" });
  },
});
