import { normalizeEmail } from "../../src/lib/email.ts";
import { memberCountry, type MemberCountry } from "../../src/lib/member-country.ts";
import { adminError, adminRequest } from "./_admin-auth.mjs";
import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";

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

type MemberInput = Partial<MemberRow> & {
  skills?: string[] | string;
};

type ChangeRequest = {
  id: string;
  username: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
  current: MemberRow;
  proposed: MemberRow;
  resolvedAt?: string;
};

type AdminInput = {
  action?: "list" | "create" | "update" | "delete" | "approve" | "reject";
  member?: MemberInput;
  username?: string;
  requestId?: string;
};

function clean(value: unknown, maxLength: number) {
  return typeof value === "string"
    ? value
        .replace(/[\r\n\t]+/g, " ")
        .trim()
        .slice(0, maxLength)
    : "";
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
  // An optional field that arrives empty was emptied on purpose; one that is missing stays as it was.
  const optional = (value: string, key: "instagram" | "linkedin" | "motivation" | "contact" | "skills") =>
    input[key] === undefined ? fallback?.[key] || "" : value;
  return {
    id: clean(input.id, 80) || fallback?.id || crypto.randomUUID(),
    name: clean(input.name, 80) || fallback?.name || "",
    country: memberCountry("country" in input ? input.country : fallback?.country),
    title: clean(input.title, 80) || fallback?.title || "",
    skills: optional(serializeSkills(input.skills), "skills"),
    email: normalizeEmail(clean(input.email, 120)) || fallback?.email || "",
    instagram: optional(clean(input.instagram, 80).replace(/^@/, ""), "instagram"),
    linkedin: optional(clean(input.linkedin, 200), "linkedin"),
    motivation: optional(clean(input.motivation, 180), "motivation"),
    contact: optional(clean(input.contact, 240), "contact"),
    createdAt: clean(input.createdAt, 40) || fallback?.createdAt || new Date().toISOString(),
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
  return `backups/immutable/${member.username || member.id}/${Date.now()}-${crypto.randomUUID()}-${reason}.json`;
}

async function backupMember(
  store: ReturnType<typeof getStore>,
  member: MemberRow,
  reason: "create" | "update" | "delete" | "admin-update",
) {
  const payload = { ...member, backupReason: reason, backedUpAt: new Date().toISOString() };
  await Promise.all([
    store.setJSON(backupKey(member), payload),
    store.setJSON(immutableBackupKey(member, reason), payload),
  ]);
}

async function getJsonRows<T>(store: ReturnType<typeof getStore>, prefix: string) {
  const { blobs } = await store.list({ prefix });
  const rows = await Promise.all(
    blobs.map((blob) => store.get(blob.key, { type: "json", consistency: "strong" })),
  );
  return rows.filter(Boolean) as T[];
}

async function getMembers(store: ReturnType<typeof getStore>) {
  const rows = await getJsonRows<MemberRow>(store, "members/");
  return rows.sort((first, second) => first.name.localeCompare(second.name, "tr"));
}

async function getRequests(store: ReturnType<typeof getStore>) {
  const rows = await getJsonRows<ChangeRequest>(store, "change-requests/pending/");
  return rows.sort((first, second) => second.requestedAt.localeCompare(first.requestedAt));
}

async function moveRequest(
  store: ReturnType<typeof getStore>,
  request: ChangeRequest,
  status: "approved" | "rejected",
) {
  const resolved = { ...request, status, resolvedAt: new Date().toISOString() };
  await Promise.all([
    store.setJSON(`change-requests/resolved/${status}/${request.id}.json`, resolved),
    store.delete(`change-requests/pending/${request.id}.json`),
  ]);
}

async function jsonResponse(store: ReturnType<typeof getStore>) {
  return Response.json(
    { members: await getMembers(store), requests: await getRequests(store) },
    { headers: { "cache-control": "no-store, private" } },
  );
}

async function handle(request: Request) {
  const input = await adminRequest<AdminInput>(
    request,
    ({ action, username }) =>
      action === "delete" && `Networking üyesi silindi: ${String(username).slice(0, 80)}`,
  );
  if (input instanceof Response) return input;

  const store = getStore({ name: "networking-members", consistency: "strong" });
  const action = input.action || "list";

  if (action === "list") return jsonResponse(store);

  if (action === "create") {
    const member = normalizeMember(input.member || {});
    if (!member.name || !member.title || !member.email || !member.username) {
      return new Response("Eksik üye bilgisi", { status: 400 });
    }
    if (!/^[a-z0-9._-]+$/.test(member.username))
      return new Response("Kullanıcı adında yalnızca a-z, 0-9, nokta, tire ve alt çizgi olabilir", {
        status: 400,
      });
    const existing = await store.get(memberKey(member), { consistency: "strong" });
    if (existing) return new Response("Bu kullanıcı adı zaten var", { status: 409 });
    await Promise.all([
      store.setJSON(memberKey(member), member),
      backupMember(store, member, "create"),
    ]);
    return jsonResponse(store);
  }

  if (action === "update") {
    const username = clean(input.username || input.member?.username, 80).toLowerCase();
    if (!username) return new Response("Kullanıcı adı gerekli", { status: 400 });
    const current = await store.get(memberKey({ username, id: "" }), {
      type: "json",
      consistency: "strong",
    });
    if (!current) return new Response("Üye bulunamadı", { status: 404 });
    const member = normalizeMember({ ...input.member, username }, current as MemberRow);
    await Promise.all([
      store.setJSON(memberKey(member), member),
      backupMember(store, member, "admin-update"),
    ]);
    return jsonResponse(store);
  }

  if (action === "delete") {
    const username = clean(input.username, 80).toLowerCase();
    if (!username) return new Response("Kullanıcı adı gerekli", { status: 400 });
    const current = await store.get(memberKey({ username, id: "" }), {
      type: "json",
      consistency: "strong",
    });
    if (current) await backupMember(store, current as MemberRow, "delete");
    await store.delete(memberKey({ username, id: "" }));
    return jsonResponse(store);
  }

  if (action === "approve" || action === "reject") {
    const requestId = clean(input.requestId, 80);
    const changeRequest = await store.get(`change-requests/pending/${requestId}.json`, {
      type: "json",
      consistency: "strong",
    });
    if (!changeRequest) return new Response("Talep bulunamadı", { status: 404 });
    const typedRequest = changeRequest as ChangeRequest;
    if (action === "approve") {
      const current = await store.get(memberKey(typedRequest.proposed), { consistency: "strong" });
      if (!current)
        return new Response("Bu üye silinmiş. Talebi reddederek kapatabilirsin.", { status: 409 });
      await Promise.all([
        store.setJSON(memberKey(typedRequest.proposed), typedRequest.proposed),
        backupMember(store, typedRequest.proposed, "update"),
      ]);
    }
    await moveRequest(store, typedRequest, action === "approve" ? "approved" : "rejected");
    return jsonResponse(store);
  }

  return new Response("Geçersiz işlem", { status: 400 });
}

export default async (request: Request) => {
  try {
    return await handle(request);
  } catch (error) {
    return adminError(error, "Üye kayıtları alınamadı");
  }
};

export const config: Config = { path: "/api/networking/admin" };
