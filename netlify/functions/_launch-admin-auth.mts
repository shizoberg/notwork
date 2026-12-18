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
const decemberOrganizers: Record<string, { username: string; passwordHash: string }> = {
  "14-aralik-2026": { username: "notwork-ankara", passwordHash: "c184836071447ba7bfcda3053c2407fa6540a65f37257b836f9bc94786823d1e" },
  "12-aralik-2026-de": { username: "notwork-munih", passwordHash: "fe3d2ac34294ea38b7ed8ede5a1526a733d9fe9a80a8fcdf654f49c0501a9d75" },
  "19-aralik-2026": { username: "notwork-izmir-19", passwordHash: "8acef3a4242ba018e763db43b71b2e77fe4a2421a70a63eba536c01e38ad3d37" },
  "19-aralik-ankara-2026": { username: "notwork-ankara-19", passwordHash: "8acef3a4242ba018e763db43b71b2e77fe4a2421a70a63eba536c01e38ad3d37" },
};
// Events where the shared notwork organizer account also works next to the event's own account.
const sharedFallbackEvents = ["19-aralik-2026", "19-aralik-ankara-2026"];
export function launchCredentials(username: unknown, password: unknown, eventSlug = slug): boolean {
  if (sharedFallbackEvents.includes(eventSlug) && decemberOrganizers[eventSlug]) {
    const own = decemberOrganizers[eventSlug];
    if (typeof username === "string" && typeof password === "string" && equal(username, own.username)
      && equal(createHash("sha256").update(password).digest("hex"), own.passwordHash)) return true;
    return sharedCredentials(username, password, eventSlug);
  }
  return sharedCredentials(username, password, eventSlug);
}
function sharedCredentials(username: unknown, password: unknown, eventSlug: string) {
  const organizer = sharedFallbackEvents.includes(eventSlug) ? undefined : decemberOrganizers[eventSlug];
  const expected = organizer?.passwordHash ?? (eventSlug !== slug && isExperienceEvent(eventSlug) ? (process.env.NOTWORK_ADMIN_PASSWORD_HASH || "c230b2d9efd531e535f5a65ebb6cb54158e3f60fdd4213b0be5e62becc3653ce") : process.env.LAUNCH_ADMIN_PASSWORD_HASH || "");
  const account = organizer?.username ?? (eventSlug !== slug && isExperienceEvent(eventSlug) ? (process.env.NOTWORK_ADMIN_USERNAME || "notwork") : process.env.LAUNCH_ADMIN_USERNAME || "");
  return (
    typeof username === "string" &&
    typeof password === "string" &&
    expected.length === 64 &&
    account.length > 0 &&
    equal(username, account) &&
    equal(createHash("sha256").update(password).digest("hex"), expected)
  );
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
