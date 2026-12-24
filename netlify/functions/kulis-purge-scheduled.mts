import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";

// Kulis stories are kept for at most 30 days, as /kvkk says. The team can delete them sooner.
export const keepDays = 29; // Runs once a day, so nothing passes 30 days.

export default async () => {
  const oldest = new Date(Date.now() - keepDays * 86_400_000).toISOString();
  for (const name of ["kulis-stories", "kulis-stories-demo"]) {
    const store = getStore({ name, consistency: "strong" });
    const { blobs } = await store.list({ prefix: "stories/" });
    for (const { key } of blobs) {
      const story = (await store.get(key, { type: "json" })) as { createdAt?: string } | null;
      if (story && (story.createdAt || "") < oldest) await store.delete(key);
    }
  }
  return new Response("ok");
};

export const config: Config = { schedule: "@daily" };
