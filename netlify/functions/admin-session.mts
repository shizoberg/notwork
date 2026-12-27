import type { Config } from "@netlify/functions";
import { handleAdminSession } from "./_admin-auth.mjs";

export default async (request: Request) => {
  try {
    return await handleAdminSession(request);
  } catch (error) {
    console.error("admin session", error instanceof Error ? error.name : "unknown");
    return new Response("Şu an giriş yapılamıyor. Biraz sonra tekrar dene.", {
      status: 503,
      headers: { "cache-control": "no-store, private" },
    });
  }
};

export const config: Config = { path: "/api/admin/session" };
