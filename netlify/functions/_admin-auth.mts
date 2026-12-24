import { createHash, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { atomicState, readAtomicState } from "./_atomic-state.mjs";

// The only place that knows the main admin password. The hash comes from the environment and has no
// fallback: without ADMIN_PASSWORD_HASH (SHA-256 hex) every admin endpoint stays closed.
const maxFailures = 10;
const windowMs = 15 * 60_000;
const emptyAttempts = () => ({ count: 0, until: 0 });

function matches(password: unknown, expected: string) {
  if (typeof password !== "string") return false;
  const actual = Buffer.from(createHash("sha256").update(password).digest("hex"));
  const wanted = Buffer.from(expected);
  return actual.length === wanted.length && timingSafeEqual(actual, wanted);
}

/** Returns null when the password is right, otherwise the response to send back. */
export async function denyAdmin(request: Request, password: unknown): Promise<Response | null> {
  const expected = (process.env.ADMIN_PASSWORD_HASH || "").trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(expected))
    return new Response("Admin şifresi sunucuda yapılandırılmadı", { status: 503 });
  // Not an attempt: event organizers call shared endpoints with only their session cookie.
  if (typeof password !== "string" || !password)
    return new Response("Yetkisiz erişim", { status: 401 });

  // Netlify sets this header itself, so a caller cannot choose its own address.
  const ip = request.headers.get("x-nf-client-connection-ip") || "unknown";
  const store = getStore({ name: "admin-auth", consistency: "strong" });
  const key = `admin-auth/${createHash("sha256").update(ip).digest("hex")}.json`;
  const blocked = (state: { count: number; until: number }) =>
    state.until > Date.now() && state.count >= maxFailures;
  const tooMany = () =>
    new Response("Çok fazla deneme. 15 dakika sonra tekrar dene.", { status: 429 });

  if (matches(password, expected))
    return blocked(await readAtomicState(store, key, emptyAttempts)) ? tooMany() : null;
  const limited = await atomicState(store, key, emptyAttempts, (state) => {
    if (blocked(state)) return true;
    if (state.until <= Date.now()) {
      state.count = 0;
      state.until = Date.now() + windowMs;
    }
    state.count += 1;
    return false;
  });
  return limited ? tooMany() : new Response("Yetkisiz erişim", { status: 401 });
}
