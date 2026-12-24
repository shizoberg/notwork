import { createFileRoute } from "@tanstack/react-router";

// Catches removed pages so the redirect in de.tsx also runs for them.
export const Route = createFileRoute("/de/$")({ component: () => null });
