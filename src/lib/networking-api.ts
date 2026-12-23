import { memberCountry, type MemberCountry } from "./member-country";

export type Member = {
  id: string;
  name: string;
  country?: MemberCountry;
  title: string;
  skills: string[];
  email?: string;
  instagram?: string;
  linkedin?: string;
  motivation?: string;
  contact?: string;
  photoUrl?: string;
  username: string;
  createdAt: number;
  consentAt?: string;
  marketingOptIn?: boolean;
  marketingPreferenceVersion?: string;
  verifiedMember?: boolean;
};

const API_URL = "/api/networking/members";

type SheetRow = Record<string, string | number | boolean | undefined>;

export async function listMembers(): Promise<Member[]> {
  const response = await fetch(API_URL, { cache: "no-store", credentials: "same-origin" });
  if (!response.ok) throw new Error("Networking kayıtları alınamadı");
  const rows = (await response.json()) as SheetRow[];
  return rows
    .map((row, index) => ({
      id: String(row.id || "").trim() || `sheet-row-${index}`,
      name: String(row.name || "").trim(),
      country: memberCountry(row.country),
      title: String(row.jobTitle || row.title || "").replace(/(?:\d{1,2}\s+(?:Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık)(?:\s+2026)?\s*(?:katılımcısı|notwork katılımcısı)?|katılımcısı)\s*[·–-]?\s*/gi, "").trim() || "notwork üyesi",
      skills: parseSkills(String(row.skills || "")),
      email: String(row.email || "").trim() || undefined,
      instagram:
        String(row.instagram || "")
          .trim()
          .replace(/^@/, "") || undefined,
      linkedin: String(row.linkedin || "").trim() || undefined,
      motivation: String(row.motivation || "").trim() || undefined,
      contact: String(row.contact || "").trim() || undefined,
      photoUrl: String(row.photoUrl || "").trim() || undefined,
      username: String(row.username || "")
        .trim()
        .toLowerCase(),
      createdAt: Date.parse(String(row.createdAt || "")) || 0,
      consentAt: String(row.consentAt || "").trim() || undefined,
      verifiedMember: row.verifiedMember === true || String(row.verifiedMember) === "true",
    }))
    .filter((member) => member.name && member.title)
    .sort(
      (first, second) =>
        Number(Boolean(second.photoUrl)) - Number(Boolean(first.photoUrl)) ||
        second.createdAt - first.createdAt ||
        second.name.localeCompare(first.name, "tr"),
    );
}

/** The public directory, without contacts. Event guests outside the directory have no name. */
export async function listPeople(): Promise<Member[]> {
  const response = await fetch(`${API_URL}?view=people`);
  if (!response.ok) throw new Error("Networking kayıtları alınamadı");
  const rows = (await response.json()) as (Pick<
    Member,
    "id" | "title" | "skills" | "verifiedMember"
  > &
    Partial<Pick<Member, "name" | "username" | "photoUrl">>)[];
  return rows.map((row) => ({
    ...row,
    name: row.name || "",
    username: row.username || "",
    createdAt: 0,
  }));
}

export async function addMember(input: Omit<Member, "id" | "createdAt">): Promise<Member> {
  const member: Member = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  };
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(member),
  });
  if (!response.ok) throw new Error("Networking kaydı eklenemedi");
  return member;
}

export async function saveMember(member: Member): Promise<void> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(member),
  });
  if (!response.ok) throw new Error("Networking kaydı güncellenemedi");
}

export async function updateMember(
  username: string,
  input: Omit<Member, "id" | "username" | "createdAt">,
): Promise<void> {
  const response = await fetch(API_URL, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username,
      ...input,
    }),
  });
  if (!response.ok) throw new Error("Networking kaydı güncellenemedi");
}

export function createUsername(name: string, existingUsernames: string[]): string {
  const base =
    name
      .toLocaleLowerCase("tr-TR")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ı/g, "i")
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 28) || "notworker";
  const used = new Set(existingUsernames.map((username) => username.toLowerCase()));
  if (!used.has(base)) return base;
  let suffix = 2;
  while (used.has(`${base}${suffix}`)) suffix += 1;
  return `${base}${suffix}`;
}

export function parseSkills(raw: string): string[] {
  return raw
    .split(/[,;\n]/g)
    .map((skill) => skill.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 8);
}
