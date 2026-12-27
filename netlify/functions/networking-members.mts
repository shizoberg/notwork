import { normalizeEmail } from "../../src/lib/email.ts";
import { memberCountry, type MemberCountry } from "../../src/lib/member-country.ts";
import { recordMarketingPreference } from "./_announcements.mjs";
import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";
import { isTestMemberEmail } from "./_test-members.mjs";
import { listAttendees, publicMember, publicPerson } from "./_public-people.mjs";
import { listSharedProfiles, sharedProfilesUrl } from "./_shared-profiles.mjs";
import seedMembers from "../data/networking-seed.json" with { type: "json" };
import {
  canSeeContacts,
  getMemberProfileBySession,
  getNetworkingDirectoryState,
} from "./_member-profile-store.mjs";

type MemberRow = {
  country?: MemberCountry;
  id: string;
  name: string;
  title: string;
  skills: string;
  email: string;
  instagram: string;
  linkedin: string;
  motivation: string;
  contact: string;
  createdAt: string;
  username: string;
  consentAt: string;
};

type MemberInput = {
  country?: unknown;
  id?: string;
  name?: string;
  title?: string;
  skills?: string[] | string;
  email?: string;
  instagram?: string;
  linkedin?: string;
  motivation?: string;
  contact?: string;
  createdAt?: number | string;
  username?: string;
  consentAt?: string;
  marketingOptIn?: boolean;
  marketingPreferenceVersion?: string;
};

type ChangeRequest = {
  id: string;
  username: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
  current: MemberRow;
  proposed: MemberRow;
};

function clean(value: unknown, maxLength: number) {
  return typeof value === "string"
    ? value
        .replace(/[\r\n\t]+/g, " ")
        .trim()
        .slice(0, maxLength)
    : "";
}

function readMemberSessionCookie(request: Request) {
  const cookie = request.headers.get("cookie") || "";
  const row = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("notwork_profile_session="));
  return row ? decodeURIComponent(row.slice("notwork_profile_session=".length)) : "";
}

function serializeSkills(value: MemberInput["skills"]) {
  if (Array.isArray(value))
    return value
      .map((skill) => clean(skill, 40))
      .filter(Boolean)
      .join(", ");
  return clean(value, 240);
}

function normalizeMember(input: MemberInput, fallback?: Partial<MemberRow>): MemberRow {
  const createdAt =
    typeof input.createdAt === "number"
      ? new Date(input.createdAt).toISOString()
      : clean(input.createdAt, 40) || fallback?.createdAt || new Date().toISOString();
  return {
    id: clean(input.id, 80) || fallback?.id || crypto.randomUUID(),
    name: clean(input.name, 80) || fallback?.name || "",
    country: memberCountry("country" in input ? input.country : fallback?.country),
    title: clean(input.title, 80) || fallback?.title || "",
    skills: serializeSkills(input.skills) || fallback?.skills || "",
    email: clean(input.email, 120) || fallback?.email || "",
    instagram: clean(input.instagram, 80).replace(/^@/, "") || fallback?.instagram || "",
    linkedin: clean(input.linkedin, 200) || fallback?.linkedin || "",
    motivation: clean(input.motivation, 180) || fallback?.motivation || "",
    contact: clean(input.contact, 240) || fallback?.contact || "",
    createdAt,
    username: clean(input.username, 80).toLowerCase() || fallback?.username || "",
    consentAt: clean(input.consentAt, 40) || fallback?.consentAt || "",
  };
}

function memberKey(member: Pick<MemberRow, "id" | "username">) {
  return `members/${member.username || member.id}.json`;
}

function backupKey(member: Pick<MemberRow, "id" | "username">) {
  return `backups/latest/${member.username || member.id}.json`;
}

function immutableBackupKey(member: Pick<MemberRow, "id" | "username">, reason: string) {
  const safeReason = reason.replace(/[^a-z0-9-]+/gi, "-").toLowerCase();
  return `backups/immutable/${member.username || member.id}/${Date.now()}-${crypto.randomUUID()}-${safeReason}.json`;
}

async function backupMember(
  store: ReturnType<typeof getStore>,
  member: MemberRow,
  reason: "seed" | "create" | "update" | "reconcile" | "delete" | "admin-update",
) {
  const immutableKey = immutableBackupKey(member, reason);
  const payload = {
    ...member,
    backupReason: reason,
    backedUpAt: new Date().toISOString(),
  };
  await Promise.all([
    store.setJSON(backupKey(member), payload),
    store.setJSON(immutableKey, payload),
  ]);
}

async function backupMembers(
  store: ReturnType<typeof getStore>,
  members: MemberRow[],
  reason: "seed" | "create" | "update" | "reconcile",
) {
  await Promise.all(members.map((member) => backupMember(store, member, reason)));
}

function changeRequestKey(request: Pick<ChangeRequest, "id">) {
  return `change-requests/pending/${request.id}.json`;
}

async function ensureSeeded(store: ReturnType<typeof getStore>) {
  const seeded = await store.get("meta/seeded-v1", { consistency: "strong" });
  if (seeded) return;

  const members = (seedMembers as MemberRow[])
    .map((member) => normalizeMember(member))
    .filter(
      (member) =>
        member.name && member.title && member.username && !isTestMemberEmail(member.email),
    );
  await Promise.all(members.map((member) => store.setJSON(memberKey(member), member)));
  await backupMembers(store, members, "seed");
  await store.set("meta/seeded-v1", new Date().toISOString());
}

async function getBlobRows(
  store: ReturnType<typeof getStore>,
  consistency: "strong" | "eventual" = "strong",
) {
  await ensureSeeded(store);
  const { blobs } = await store.list({ prefix: "members/" });
  const rows = await Promise.all(
    blobs.map((blob) => store.get(blob.key, { type: "json", consistency })),
  );
  return (rows.filter(Boolean) as MemberRow[]).filter((row) => !isTestMemberEmail(row.email));
}

async function getRows(
  store: ReturnType<typeof getStore>,
  consistency: "strong" | "eventual" = "strong",
) {
  const rows = await getBlobRows(store, consistency);
  const merged = new Map<string, MemberRow>();
  for (const row of rows) {
    const key = String(row.username || row.id || "").toLowerCase();
    if (key) merged.set(key, row);
  }
  return [...merged.values()];
}

async function ensureBackedUp(store: ReturnType<typeof getStore>) {
  const backedUp = await store.get("meta/backed-up-v1", { consistency: "strong" });
  if (backedUp) return;
  const rows = await getRows(store);
  await backupMembers(store, rows, "reconcile");
  await store.set("meta/backed-up-v1", new Date().toISOString());
}

const photoUrlOf = (username: string, version?: string) =>
  version
    ? `/api/member-profile?networkPhoto=${encodeURIComponent(username)}&v=${encodeURIComponent(version)}`
    : "";

const publicListHeaders = {
  "x-robots-tag": "noindex",
  "cache-control": "public, max-age=60",
  // Same list for everyone, without contacts: serve the last copy at once, refresh it behind the scenes.
  "netlify-cdn-cache-control": "public, durable, s-maxage=300, stale-while-revalidate=3600",
};

export default async (request: Request, _context: Context) => {
  const store = getStore({ name: "networking-members", consistency: "strong" });

  if (request.method === "GET" && new URL(request.url).searchParams.get("view") === "people") {
    if (sharedProfilesUrl()) {
      try {
        return Response.json(await listSharedProfiles(), { headers: publicListHeaders });
      } catch (error) {
        // Only the error code: the message can hold the address of the database.
        console.error("shared profiles unavailable", (error as { code?: string }).code ?? "");
        return new Response("Profiller şu an alınamıyor", {
          status: 503,
          headers: { "cache-control": "no-store" },
        });
      }
    }
    const [rows, { photoVersions, verification }] = await Promise.all([
      getRows(store, "eventual"),
      getNetworkingDirectoryState(),
    ]);
    const attendees = await listAttendees(
      new Set(rows.map((row) => normalizeEmail(row.email)).filter(Boolean)),
    );
    const members = [...rows]
      .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
      .map((row) => ({
        name: row.name,
        photoUrl: photoUrlOf(row.username, photoVersions.get(row.username)),
        title: row.title,
        skills: row.skills.split(/[,;]/).map((skill) => skill.trim()),
        verifiedMember: verification.get(row.username) || false,
      }))
      .sort((first, second) => Number(Boolean(second.photoUrl)) - Number(Boolean(first.photoUrl)));
    const people = [
      ...members.map((row, index) => publicMember(`uye-${index + 1}`, row)),
      ...attendees.map((row, index) => publicPerson(`kisi-${index + 1}`, row)),
    ].filter(Boolean);
    return Response.json(people, { headers: publicListHeaders });
  }

  if (request.method === "GET") {
    await ensureBackedUp(store);
    const [rows, memberSession, { photoVersions, verification: memberVerification }] = await Promise.all([
      getRows(store, "eventual"),
      getMemberProfileBySession(readMemberSessionCookie(request)),
      getNetworkingDirectoryState(),
    ]);
    const canViewContacts = Boolean(memberSession && canSeeContacts(memberSession.profile));
    const responseRows = rows.map((row) => {
      const photoVersion = photoVersions.get(row.username);
      return {
        ...row,
        email: canViewContacts ? row.email : "",
        instagram: canViewContacts ? row.instagram : "",
        linkedin: canViewContacts ? row.linkedin : "",
        contact: canViewContacts ? row.contact : "",
        verifiedMember: memberVerification.get(row.username) || false,
        photoUrl: photoUrlOf(row.username, photoVersion),
      };
    });
    return Response.json(responseRows, {
      headers: { "cache-control": "no-store, private", vary: "Cookie", "x-robots-tag": "noindex" },
    });
  }

  if (request.method === "POST") {
    const input = (await request.json().catch(() => null)) as MemberInput | null;
    if (!input) return new Response("Geçersiz istek", { status: 400 });
    // Anyone may add a new card. The id and dates are ours: sync trusts them to link a card to a profile.
    const member = normalizeMember({ ...input, id: undefined, createdAt: undefined });
    if (!member.name || !member.title || !member.email || !member.username) {
      return new Response("Eksik kayıt bilgisi", { status: 400 });
    }

    if (!/^[a-z0-9._-]+$/.test(member.username))
      return new Response("Geçersiz kullanıcı adı", { status: 400 });

    await ensureSeeded(store);
    // Never replace a card from here; changes go through PATCH and admin approval.
    const email = normalizeEmail(member.email); // Not tr-TR: it turns the "I" of an address into "ı".
    const taken = (await getRows(store)).some(
      (row) =>
        row.username === member.username ||
        normalizeEmail(row.email) === email,
    );
    const created =
      !taken && (await store.setJSON(memberKey(member), member, { onlyIfNew: true })).modified;
    if (!created)
      return new Response("Bu kullanıcı adı veya e-posta ile kayıt zaten var", { status: 409 });
    await backupMember(store, member, "create");
    if (input.marketingPreferenceVersion === "2026-09-09" && input.marketingOptIn === true)
      await recordMarketingPreference(member.email, true, undefined, "networking-registration");
    return Response.json({ ok: true }, { status: 201 });
  }

  if (request.method === "PATCH") {
    const input = (await request.json().catch(() => null)) as MemberInput | null;
    if (!input) return new Response("Geçersiz istek", { status: 400 });
    const username = clean(input.username, 80).toLowerCase();
    if (!username) return new Response("Kullanıcı adı gerekli", { status: 400 });

    const existing = (await getRows(store)).find((row) => row.username === username);
    if (!existing) return new Response("Kayıt bulunamadı", { status: 404 });

    const member = normalizeMember({ ...input, id: existing.id, username }, existing);
    const changeRequest: ChangeRequest = {
      id: crypto.randomUUID(),
      username,
      requestedAt: new Date().toISOString(),
      status: "pending",
      current: existing,
      proposed: member,
    };
    await store.setJSON(changeRequestKey(changeRequest), changeRequest);
    if (input.marketingPreferenceVersion === "2026-09-09" && input.marketingOptIn === true)
      await recordMarketingPreference(member.email, true, undefined, "networking-registration");
    return Response.json({ ok: true, pendingApproval: true });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = { path: "/api/networking/members" };
