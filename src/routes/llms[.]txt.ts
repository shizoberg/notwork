import { createFileRoute } from "@tanstack/react-router";
import { llmsText } from "@/lib/llms";

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(llmsText(), { headers: { "content-type": "text/plain; charset=utf-8" } }),
    },
  },
});
