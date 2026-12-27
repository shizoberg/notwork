/** What a visitor may write on a shared page: short names and jobs, no links, addresses or numbers. */
export function shareText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length > max || !/^[\p{L}\p{M}\d .,'’&+-]*$/u.test(text)) return "";
  return /\d{4,}|\.\S{2}|www/iu.test(text) ? "" : text;
}

/** Everything a shared page shows travels inside its link, so nothing is stored. */
export function encodeShare(values: unknown[]) {
  const bytes = new TextEncoder().encode(JSON.stringify(values));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

export function decodeShare(code: unknown): unknown[] | null {
  if (typeof code !== "string" || !/^[\w-]{4,300}$/.test(code)) return null;
  try {
    const raw = atob(code.replaceAll("-", "+").replaceAll("_", "/"));
    const values: unknown = JSON.parse(
      new TextDecoder().decode(Uint8Array.from(raw, (char) => char.charCodeAt(0))),
    );
    return Array.isArray(values) ? values : null;
  } catch {
    return null;
  }
}

/** Shared pages carry a visitor's name in their address, so what we measure leaves that part out. */
export const measuredPath = (path: string) =>
  path.replace(/^\/(kart|wrapped)\/.+/, "/$1/paylasilan");
