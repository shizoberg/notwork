import { publicMember, type PublicPerson } from "./_public-people.mjs";

// Profiles kept in the database that notwork shares with the other projects. Read only: the login in
// SHARED_PROFILES_DATABASE_URL may only select from this view (docs/shared-profiles.sql).
const query = `SELECT name, title, skills, photo_url, verified
  FROM public_profiles ORDER BY (photo_url IS NULL), created_at DESC LIMIT 1000`;

type Row = {
  name: string | null;
  title: string | null;
  skills: string[] | null;
  photo_url: string | null;
  verified: boolean | null;
};

export const sharedProfilesUrl = () => process.env.SHARED_PROFILES_DATABASE_URL?.trim() || "";

/** Always checks the server's certificate, whatever the pasted address asks for. */
export function checkedAddress(address: string) {
  const url = new URL(address);
  url.searchParams.delete("channel_binding");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (local) url.searchParams.delete("sslmode");
  else url.searchParams.set("sslmode", "verify-full");
  return url.toString();
}

let pool: { query: (text: string) => Promise<{ rows: unknown[] }> } | undefined;

export async function listSharedProfiles(): Promise<PublicPerson[]> {
  if (!pool) {
    const { getDatabase } = await import("@netlify/database");
    const database = getDatabase({ connectionString: checkedAddress(sharedProfilesUrl()) });
    // An idle connection that drops must not take the function down; the next query opens a new one.
    database.pool.on("error", () => console.error("shared profiles connection dropped"));
    pool = database.pool;
  }
  const { rows } = await pool.query(query);
  return (rows as Row[]).flatMap((row, index) => {
    const person = publicMember(`uye-${index + 1}`, {
      name: row.name ?? "",
      title: row.title ?? "",
      skills: (row.skills ?? []).map((skill) => skill.trim()),
      photoUrl: row.photo_url?.startsWith("https://") ? row.photo_url : "",
      verifiedMember: row.verified === true,
    });
    return person ?? [];
  });
}
