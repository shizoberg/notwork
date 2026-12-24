import { createFileRoute } from "@tanstack/react-router";

// Catches removed pages so the redirect in en.tsx also runs for them.
export const Route = createFileRoute("/en/$")({ component: () => null });
