import { isExperienceEvent } from "./_event-experience.mjs";
import { createHmac, timingSafeEqual, createHash } from "node:crypto";
import { getEvent } from "./_event-registry-store.mjs";
const slug = "14-kasim-2026";
export const launchCookie = "launch_admin_session";
export function launchCookieFor(eventSlug: string) {
  return ["12-aralik-2026-de", "14-aralik-2026", "19-aralik-2026", "19-aralik-ankara-2026"].includes(eventSlug)
    ? `${launchCookie}_${eventSlug}`
    : launchCookie;
}
function equal(a: string, b: string) {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
const decemberOrganizers: Record<string, string> = {
  "14-aralik-2026": "notwork-ankara",
  "12-aralik-2026-de": "notwork-munih",
  "19-aralik-2026": "notwork-izmir-19",
  "19-aralik-ankara-2026": "notwork-ankara-19",
};
// ORGANIZER_PASSWORD_HASHES="14-aralik-2026=<sha256 hex>,19-aralik-2026=<sha256 hex>"
// An event without an entry has no organizer login of its own.
function organizerHash(eventSlug: string) {
  for (const entry of (process.env.ORGANIZER_PASSWORD_HASHES || "").split(",")) {
    const [event, hash] = entry.split("=").map((part) => part.trim());
    if (event === eventSlug) return (hash || "").toLowerCase();
  }
  return "";
}
function passwordMatches(password: string, expected: string) {
  return /^[a-f0-9]{64}$/.test(expected) && equal(createHash("sha256").update(password).digest("hex"), expected);
}
// Events where the shared notwork organizer account also works next to the event's own account.
const sharedFallbackEvents = ["19-aralik-2026", "19-aralik-ankara-2026"];
export function launchCredentials(username: unknown, password: unknown, eventSlug = slug): boolean {
  if (typeof username !== "string" || typeof password !== "string") return false;
  const organizer = decemberOrganizers[eventSlug];
  if (organizer && equal(username, organizer) && passwordMatches(password, organizerHash(eventSlug))) return true;
  if (organizer && !sharedFallbackEvents.includes(eventSlug)) return false;
  const shared = eventSlug !== slug && isExperienceEvent(eventSlug);
  const account = shared ? process.env.NOTWORK_ADMIN_USERNAME || "notwork" : process.env.LAUNCH_ADMIN_USERNAME || "";
  const expected = (shared ? process.env.NOTWORK_ADMIN_PASSWORD_HASH : process.env.LAUNCH_ADMIN_PASSWORD_HASH) || "";
  return account.length > 0 && equal(username, account) && passwordMatches(password, expected.trim().toLowerCase());
}
export function launchSession(eventId: string) {
  const secret = process.env.LAUNCH_ADMIN_SECRET;
  if (!secret || secret.length < 32) throw Error("Launch yönetici hesabı yapılandırılmadı");
  const payload = Buffer.from(JSON.stringify({ eventId, exp: Date.now() + 8 * 3600_000 })).toString(
    "base64url",
  );
  return payload + "." + createHmac("sha256", secret).update(payload).digest("base64url");
}
export async function hasLaunchSession(request: Request, identifier: string) {
  const secret = process.env.LAUNCH_ADMIN_SECRET;
  if (!secret || secret.length < 32) return false;
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return false;
  const tokens = (request.headers.get("cookie") || "").split(";").map(part => part.trim())
    .filter(part => part.startsWith(launchCookie + "=") || part.startsWith(launchCookie + "_"))
    .map(part => part.slice(part.indexOf("=") + 1));
  for (const token of tokens) {
    const [payload, sig] = token.split(".");
    if (!payload || !sig || !equal(sig, createHmac("sha256", secret).update(payload).digest("base64url"))) continue;
    try {
      const claim = JSON.parse(Buffer.from(payload, "base64url").toString());
      if (claim.exp <= Date.now()) continue;
      const event = await getEvent(identifier);
      if (event && isExperienceEvent(event.slug) && event.id === claim.eventId) return true;
    } catch { continue; }
  }
  return false;
}
export const launchAdminSlug = slug;
