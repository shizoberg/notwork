import { runWithEventRequestContext } from "./_event-product-context.mjs";
import {
  getEventNetworkDatasetInfo,
  getEventNetworkStore,
  listRegistrations,
  normalizeEmail,
} from "./_event-network-store.mjs";

// The public "who is in notwork" list. Directory members appear with their name, photo and profile link.
// Event guests who never joined the directory only agreed to take part, so they stay nameless.
// Contacts, bios and dates must not be added to this type.
export type PublicPerson = {
  id: string;
  title: string;
  skills: string[];
  verifiedMember: boolean;
  name?: string;
  username?: string;
  photoUrl?: string;
};

const eventLabel =
  /\d{1,2}\s+(?:Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık)(?:\s+20\d\d)?(?:\s+(?:notwork\s+)?katılımcısı)?/giu;

const attendeeEvents = ["19-aralik-2026", "14-aralik-2026"];

const plain = (value: string) =>
  value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i");

/** Free text without contact details or any part of the person's own name. */
export function withoutIdentity(text: string, name: string) {
  const own = new Set(
    plain(name)
      .split(/[^\p{L}\p{N}]+/u)
      .filter((part) => part.length > 1),
  );
  return text
    // Brackets mostly hold a company name, which can point to one person.
    .replace(/\([^)]*\)?/g, " ")
    .replace(/(?:https?:\/\/|www\.)\S+/gi, " ")
    .replace(/\S+@\S+\.\S+/g, " ")
    .replace(/@[\p{L}\p{N}._]+/gu, " ")
    .replace(/\+?\d[\d\s().-]{8,}\d/g, " ")
    .replace(eventLabel, " ")
    .replace(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu, (word) =>
      own.has(plain(word.split(/['’]/)[0])) ? " " : word,
    )
    .replace(
      /^\s*(?:merhaba|selam)?[\s,.!]*(?:ben(?:im)?(?:\s+ad[ıi]m)?|ad[ıi]m)(?=[\s,.:])/iu,
      " ",
    )
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.;:·|–-]+|[\s,;:·|–-]+$/g, "")
    .slice(0, 90)
    .trim();
}

export function publicPerson(
  id: string,
  row: { name: string; title: string; skills: string[]; verifiedMember: boolean },
): PublicPerson | null {
  const title = withoutIdentity(row.title, row.name);
  const skills = row.skills
    .map((skill) => withoutIdentity(skill, row.name))
    .filter(Boolean)
    .slice(0, 3);
  const useful = title.length > 2 && !/^(?:notwork )?(?:üyesi|katılımcısı)$/iu.test(title);
  if (!useful && !skills.length) return null;
  return {
    id,
    title: useful ? title : skills[0],
    skills: useful ? skills : skills.slice(1),
    verifiedMember: row.verifiedMember,
  };
}

/** A directory member, with the name they are already listed under. */
export function publicMember(
  id: string,
  row: Required<Pick<PublicPerson, "name" | "username" | "photoUrl">> &
    Omit<PublicPerson, "id" | "name" | "username" | "photoUrl">,
): PublicPerson | null {
  if (!row.name.trim() || !row.username) return null;
  const title = row.title.replace(eventLabel, " ").replace(/\s+/g, " ").replace(/^[\s·|–-]+/, "").trim();
  return {
    ...row,
    id,
    title: title || "notwork üyesi",
    skills: row.skills.filter(Boolean).slice(0, 3),
  };
}

/** Attendees of the last two events who are not in the directory yet. Read only. */
export async function listAttendees(memberEmails: Set<string>) {
  const seen = new Set(memberEmails);
  const events = await Promise.all(
    attendeeEvents.map(async (slug) => {
      try {
        return await runWithEventRequestContext(
          slug,
          "matchlab",
          async () => {
            const info = getEventNetworkDatasetInfo();
            if (info.mode !== "live") return { slug, rows: [] };
            const store = getEventNetworkStore();
            const registered = (await listRegistrations(store)).filter(
              (row) => row.participant.status === "registered",
            );
            const rows = await Promise.all(
              registered.map(async (row) => {
                const contact = (await store.get(
                  `${info.keyPrefix}/guest-contacts/${row.participant.id}.json`,
                  { type: "json" },
                )) as { email?: string } | null;
                return { row, email: normalizeEmail(contact?.email || row.profile.email || "") };
              }),
            );
            return { slug, rows };
          },
          { allowDisabled: true, allowHidden: true },
        );
      } catch (error) {
        // The directory still opens when one event cannot be read.
        console.error("attendees unavailable", slug, error instanceof Error ? error.message : "");
        return { slug, rows: [] };
      }
    }),
  );
  const people: { name: string; title: string; skills: string[]; verifiedMember: boolean }[] = [];
  for (const { rows } of events)
    for (const { row, email } of rows) {
      if (/@(?:demo\.)?example\.(?:org|com)$|@(?:test\.notwork\.local|notwork\.test)$/.test(email))
        continue;
      if (email && seen.has(email)) continue;
      if (email) seen.add(email);
      people.push({
        name: [row.profile.firstName, row.profile.lastName].filter(Boolean).join(" "),
        title: row.jobTitle || "",
        skills: row.offers,
        verifiedMember: false,
      });
    }
  return people;
}
