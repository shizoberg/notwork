import {
  createHash,
  createHmac,
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { getStore } from "@netlify/blobs";
import { atomicState, readAtomicState } from "./_atomic-state.mjs";

// The only place that knows the main admin password. The password is sent once, to sign in; after
// that every admin endpoint only accepts the session cookie. There is no fallback: without
// ADMIN_PASSWORD_HASH the admin area stays closed.
const maxFailures = 5;
const lockMs = 15 * 60_000;
const idleMs = 30 * 60_000;
const lifetimeMs = 8 * 3600_000;
const verifiedMs = 10 * 60_000;
const auditDays = 90;
const auditRows = 300;

type Session = {
  id: string;
  createdAt: number;
  seenAt: number;
  verifiedAt: number;
  ip: string;
  device: string;
  /** Changes with the password or the second step, which ends every older session. */
  credentials: string;
};
type Sessions = { byToken: Record<string, Session> };
export type AdminAuditRow = {
  at: number;
  kind: "login" | "failed" | "locked" | "verified" | "logout" | "action";
  text: string;
  ip: string;
  device: string;
};

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const store = () => getStore({ name: "admin-auth", consistency: "strong" });
const noSessions = (): Sessions => ({ byToken: {} });
const headers = { "cache-control": "no-store, private" };
const refuse = (message: string, status: number, reason?: "session" | "verify") =>
  new Response(message, {
    status,
    headers: reason ? { ...headers, "x-admin-auth": reason } : headers,
  });

// --- Password -------------------------------------------------------------------------------

const isSha256 = (hash: string) => /^[a-f0-9]{64}$/i.test(hash);
const scryptHash = /^scrypt:(\d{4,6}):(\d{1,2}):(\d):([\w-]{16,}):([\w-]{43})$/;
const usable = (hash: string) => isSha256(hash) || scryptHash.test(hash);

/** Accepts `scrypt:N:r:p:salt:hash` (scripts/admin-password.mjs) and the older plain SHA-256 hex. */
export async function passwordMatches(password: unknown, expected: string): Promise<boolean> {
  if (typeof password !== "string" || !password || password.length > 512) return false;
  if (isSha256(expected))
    return timingSafeEqual(
      Buffer.from(sha256(password), "hex"),
      Buffer.from(expected.toLowerCase(), "hex"),
    );
  const parts = scryptHash.exec(expected);
  if (!parts) return false;
  const [N, r, p] = parts.slice(1, 4).map(Number);
  const wanted = Buffer.from(parts[5], "base64url");
  const actual = await new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password.normalize("NFKC"),
      Buffer.from(parts[4], "base64url"),
      wanted.length,
      { N, r, p, maxmem: 256 * N * r },
      (error, key) => (error ? reject(error) : resolve(key)),
    ),
  );
  return timingSafeEqual(actual, wanted);
}

const configuredHash = () => (process.env.ADMIN_PASSWORD_HASH || "").trim();
const totpSecret = () => (process.env.ADMIN_TOTP_SECRET || "").replace(/[\s=]/g, "").toUpperCase();
const credentialsNow = () => sha256(`${configuredHash()}|${totpSecret()}`);

// --- Second step (RFC 6238, 6 digits, 30 seconds) -------------------------------------------

function base32(value: string) {
  let bits = "";
  for (const letter of value) {
    const index = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(letter);
    if (index < 0) throw new Error("ADMIN_TOTP_SECRET base32 değil");
    bits += index.toString(2).padStart(5, "0");
  }
  return Buffer.from((bits.match(/.{8}/g) || []).map((byte) => parseInt(byte, 2)));
}
function totpAt(step: number) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const digest = createHmac("sha1", base32(totpSecret())).update(counter).digest();
  const code = digest.readUInt32BE(digest[19] & 15) & 0x7fffffff;
  return String(code % 1_000_000).padStart(6, "0");
}
/** One step of clock drift is fine; a code that was used once is not accepted again. */
async function secondStepMatches(code: unknown) {
  if (!totpSecret()) return true;
  const typed = typeof code === "string" ? code.replace(/\s/g, "") : "";
  if (!/^\d{6}$/.test(typed)) return false;
  const now = Math.floor(Date.now() / 30_000);
  const step = [now - 1, now, now + 1].find((candidate) =>
    timingSafeEqual(Buffer.from(totpAt(candidate)), Buffer.from(typed)),
  );
  if (step === undefined) return false;
  return atomicState(
    store(),
    "admin-auth/totp.json",
    () => ({ last: 0 }),
    (state) => {
      if (step <= state.last) return false;
      state.last = step;
      return true;
    },
  );
}

// --- Who is calling -------------------------------------------------------------------------

/** Netlify sets this header itself, so a caller cannot choose its own address. */
const addressOf = (request: Request) => {
  const ip = request.headers.get("x-nf-client-connection-ip") || "unknown";
  return ip.replace(/^::ffff:(?=\d+\.)/i, "");
};
/** One person usually owns a whole IPv6 /64, so it counts as one address. */
function network(ip: string) {
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.split("::").map((part) => part.split(":").filter(Boolean));
  const zeros = Array(Math.max(0, 8 - head.length - (tail?.length || 0))).fill("0");
  return [...head, ...zeros, ...(tail || [])].slice(0, 4).join(":").toLowerCase();
}
const masked = (ip: string) =>
  ip.includes(":")
    ? `${network(ip).split(":").slice(0, 3).join(":")}:*`
    : ip.replace(/\.\d+$/, ".*");
function deviceOf(request: Request) {
  const agent = request.headers.get("user-agent") || "";
  const browser = /Edg\//.test(agent)
    ? "Edge"
    : /Firefox\//.test(agent)
      ? "Firefox"
      : /Chrome\/|CriOS\//.test(agent)
        ? "Chrome"
        : /Safari\//.test(agent)
          ? "Safari"
          : "Tarayıcı";
  const system = /iPhone|iPad/.test(agent)
    ? "iOS"
    : /Android/.test(agent)
      ? "Android"
      : /Mac OS X/.test(agent)
        ? "macOS"
        : /Windows/.test(agent)
          ? "Windows"
          : /Linux/.test(agent)
            ? "Linux"
            : "";
  return system ? `${browser}, ${system}` : browser;
}
/** Browsers always send Origin with a POST, so a missing one is not our page either. */
const sameOrigin = (request: Request) =>
  request.headers.get("origin") === new URL(request.url).origin;

async function record(request: Request, kind: AdminAuditRow["kind"], text: string) {
  const row = { at: Date.now(), kind, text, ip: masked(addressOf(request)), device: deviceOf(request) };
  await atomicState(
    store(),
    "admin-auth/audit.json",
    () => ({ rows: [] as AdminAuditRow[] }),
    (state) => {
      // One long job (sending in batches) is one line.
      if (kind === "action" && state.rows.some((old) => old.text === text && old.at > row.at - verifiedMs))
        return;
      state.rows = [row, ...state.rows].filter(({ at }) => at > row.at - auditDays * 86400_000);
      // A flood of wrong passwords must not push out what was really done.
      while (state.rows.length > auditRows) {
        const noise = state.rows.findLastIndex(({ kind }) => kind === "failed" || kind === "locked");
        state.rows.splice(noise < 0 ? state.rows.length - 1 : noise, 1);
      }
    },
  );
}

// --- Session --------------------------------------------------------------------------------

const cookieName = (request: Request) =>
  new URL(request.url).protocol === "https:" ? "__Host-notwork_admin" : "notwork_admin";
function setCookie(request: Request, token: string) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  const age = token ? lifetimeMs / 1000 : 0;
  return `${cookieName(request)}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure}`;
}
function tokenKey(request: Request) {
  const prefix = `${cookieName(request)}=`;
  const part = (request.headers.get("cookie") || "")
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(prefix));
  // Only the hash is stored, so a copy of the database opens nothing.
  return part && part.length > prefix.length ? sha256(part.slice(prefix.length)) : "";
}
const alive = (session: Session | undefined): session is Session =>
  !!session &&
  session.credentials === credentialsNow() &&
  session.createdAt > Date.now() - lifetimeMs &&
  session.seenAt > Date.now() - idleMs;
const changeSessions = <R,>(mutate: (sessions: Sessions) => R) =>
  atomicState(store(), "admin-auth/sessions.json", noSessions, mutate);

async function currentSession(request: Request) {
  const key = tokenKey(request);
  if (!key || !usable(configuredHash())) return null;
  const { byToken } = await readAtomicState(store(), "admin-auth/sessions.json", noSessions);
  const session = byToken[key];
  if (!alive(session)) return null;
  if (session.seenAt < Date.now() - 60_000)
    await changeSessions((sessions) => {
      // Signed out in the meantime: there is nothing left to extend.
      if (sessions.byToken[key]) sessions.byToken[key].seenAt = Date.now();
    });
  return session;
}

/**
 * Returns null when a signed-in admin sent this request, otherwise the response to send back.
 * `sensitive` names an action that needs the password typed in the last ten minutes; it is also
 * written to the audit log.
 */
export async function denyAdmin(request: Request, sensitive?: string): Promise<Response | null> {
  const session = await currentSession(request);
  if (!session) return refuse("Oturum gerekli", 401, "session");
  if (!sameOrigin(request)) return refuse("Geçersiz kaynak", 403);
  if (!sensitive) return null;
  if (session.verifiedAt < Date.now() - verifiedMs)
    return refuse("Bu işlem için şifreni yeniden gir", 403, "verify");
  await record(request, "action", sensitive);
  return null;
}

async function readJson<T>(request: Request, maxBody: number): Promise<T | Response> {
  if (Number(request.headers.get("content-length") || 0) > maxBody)
    return refuse("İstek çok büyük", 413);
  const raw = await request.text();
  if (raw.length > maxBody) return refuse("İstek çok büyük", 413);
  try {
    const input = JSON.parse(raw || "{}");
    if (input && typeof input === "object" && !Array.isArray(input)) return input as T;
  } catch {
    // Same answer as for JSON that is not an object.
  }
  return refuse("Geçersiz istek", 400);
}

/** For endpoints that only admins call: checks the caller before the body is even read. */
export async function adminRequest<T>(
  request: Request,
  sensitive?: (input: T) => string | false | undefined,
): Promise<T | Response> {
  if (request.method !== "POST") return refuse("Method not allowed", 405);
  const denied = await denyAdmin(request);
  if (denied) return denied;
  const input = await readJson<T>(request, 2_000_000);
  if (input instanceof Response) return input;
  const action = sensitive?.(input);
  const unverified = action ? await denyAdmin(request, action) : null;
  return unverified || input;
}

/** Our own checks throw a plain Error written for the reader. Anything else stays in the log. */
export function adminError(error: unknown, fallback: string, status = 400) {
  if (error instanceof Error && error.constructor === Error && !("code" in error))
    return refuse(error.message, status);
  console.error(fallback, error instanceof Error ? error.name : "unknown");
  return refuse(fallback, 500);
}

// --- Signing in and out: /api/admin/session -------------------------------------------------

type SessionInput = { action?: string; password?: unknown; code?: unknown; id?: unknown };

/** Counts the attempt before checking it, so parallel guesses cannot slip past the limit. */
async function attempt(request: Request, check: () => Promise<boolean>): Promise<Response | null> {
  if (!usable(configuredHash())) return refuse("Admin şifresi sunucuda ayarlanmadı", 503);
  const key = `admin-auth/attempts/${sha256(network(addressOf(request)))}.json`;
  const clear = () => ({ count: 0, until: 0 });
  const count = await atomicState(store(), key, clear, (state) => {
    if (state.until <= Date.now()) Object.assign(state, { count: 0, until: Date.now() + lockMs });
    return (state.count += state.count > maxFailures ? 0 : 1);
  });
  if (count > maxFailures) return refuse("Çok fazla deneme. 15 dakika sonra tekrar dene.", 429);
  if (await check()) {
    await atomicState(store(), key, clear, (state) => void Object.assign(state, clear()));
    return null;
  }
  if (count === maxFailures) await record(request, "locked", "Çok fazla yanlış deneme, 15 dakika kilit");
  else await record(request, "failed", "Yanlış şifre veya kod");
  return refuse("Bilgiler hatalı. Kontrol edip tekrar dene.", 401);
}

export async function handleAdminSession(request: Request): Promise<Response> {
  if (request.method !== "POST") return refuse("Method not allowed", 405);
  if (!sameOrigin(request)) return refuse("Geçersiz kaynak", 403);
  const input = await readJson<SessionInput>(request, 4_000);
  if (input instanceof Response) return input;
  const key = tokenKey(request);

  if (input.action === "status")
    return Response.json(
      { authenticated: !!(await currentSession(request)), secondStep: !!totpSecret() },
      { headers },
    );

  if (input.action === "login") {
    const failed = await attempt(
      request,
      async () =>
        (await passwordMatches(input.password, configuredHash())) &&
        (await secondStepMatches(input.code)),
    );
    if (failed) return failed;
    const token = randomBytes(32).toString("base64url");
    const now = Date.now();
    await changeSessions((sessions) => {
      // A new sign-in always gets a new token; the one this browser had ends here.
      delete sessions.byToken[key];
      for (const [old, session] of Object.entries(sessions.byToken))
        if (!alive(session)) delete sessions.byToken[old];
      sessions.byToken[sha256(token)] = {
        id: randomUUID(),
        createdAt: now,
        seenAt: now,
        verifiedAt: now,
        ip: masked(addressOf(request)),
        device: deviceOf(request),
        credentials: credentialsNow(),
      };
    });
    await record(request, "login", "Giriş yapıldı");
    return Response.json(
      { authenticated: true },
      { headers: { ...headers, "set-cookie": setCookie(request, token) } },
    );
  }

  if (input.action === "logout") {
    const ended = await changeSessions(({ byToken }) => {
      const known = alive(byToken[key]);
      delete byToken[key];
      return known;
    });
    if (ended) await record(request, "logout", "Çıkış yapıldı");
    return Response.json(
      { authenticated: false },
      { headers: { ...headers, "set-cookie": setCookie(request, "") } },
    );
  }

  const session = await currentSession(request);
  if (!session) return refuse("Oturum gerekli", 401, "session");

  if (input.action === "verify") {
    const failed = await attempt(request, () => passwordMatches(input.password, configuredHash()));
    if (failed) return failed;
    await changeSessions(({ byToken }) => {
      if (byToken[key]) byToken[key].verifiedAt = Date.now();
    });
    await record(request, "verified", "Şifre yeniden doğrulandı");
    return Response.json({ verified: true }, { headers });
  }

  if (input.action === "endOthers" || input.action === "end") {
    const ended = await changeSessions(({ byToken }) => {
      const others = Object.entries(byToken).filter(
        ([token, row]) => token !== key && (input.action === "endOthers" || row.id === input.id),
      );
      for (const [token] of others) delete byToken[token];
      return others.length;
    });
    if (ended) await record(request, "logout", `${ended} başka oturum kapatıldı`);
  } else if (input.action !== "overview") return refuse("Geçersiz işlem", 400);

  const [{ byToken }, audit] = await Promise.all([
    readAtomicState(store(), "admin-auth/sessions.json", noSessions),
    readAtomicState(store(), "admin-auth/audit.json", () => ({ rows: [] as AdminAuditRow[] })),
  ]);
  return Response.json(
    {
      strongHash: !isSha256(configuredHash()),
      secondStep: !!totpSecret(),
      sessions: Object.entries(byToken)
        .filter(([, row]) => alive(row))
        .map(([token, { id, createdAt, seenAt, ip, device }]) => ({
          id,
          createdAt,
          seenAt,
          ip,
          device,
          current: token === key,
        }))
        .sort((first, second) => second.seenAt - first.seenAt),
      audit: audit.rows,
    },
    { headers },
  );
}
