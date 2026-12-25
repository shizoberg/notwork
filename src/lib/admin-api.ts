// Every admin request goes through here. The browser sends the session cookie by itself, so no
// page keeps the password: it is typed into the sign-in form and into the confirmation dialog only.

const signedOutEvent = "notwork-admin-signed-out";
let askPassword: (() => Promise<boolean>) | null = null;

/** The sign-in screen listens here, so an expired session closes the panel wherever it is noticed. */
export function onAdminSignedOut(listener: (expired: boolean) => void) {
  const handle = (event: Event) => listener((event as CustomEvent<boolean>).detail);
  window.addEventListener(signedOutEvent, handle);
  return () => window.removeEventListener(signedOutEvent, handle);
}
const signedOut = (expired: boolean) =>
  window.dispatchEvent(new CustomEvent(signedOutEvent, { detail: expired }));

/** Registers the dialog that confirms the password before a sensitive action. */
export function onAdminPasswordNeeded(ask: () => Promise<boolean>) {
  askPassword = ask;
  return () => {
    if (askPassword === ask) askPassword = null;
  };
}

export async function adminFetch(path: string, body: object = {}): Promise<Response> {
  const send = () =>
    fetch(path, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  const response = await send();
  const reason = response.headers.get("x-admin-auth");
  if (reason === "session") signedOut(true);
  if (reason === "verify" && askPassword && (await askPassword())) return send();
  return response;
}

export async function adminRequest<T>(
  path: string,
  body: object = {},
  fallback = "İşlem tamamlanamadı.",
): Promise<T> {
  const response = await adminFetch(path, body);
  if (!response.ok) {
    const text = await response.text();
    // A proxy or host error page is not a message for the reader.
    throw new Error(text && text.length < 300 && !text.includes("<") ? text : fallback);
  }
  return response.json() as Promise<T>;
}

export type AdminSecurityOverview = {
  strongHash: boolean;
  secondStep: boolean;
  sessions: Array<{
    id: string;
    createdAt: number;
    seenAt: number;
    ip: string;
    device: string;
    current: boolean;
  }>;
  audit: Array<{
    at: number;
    kind: "login" | "failed" | "locked" | "verified" | "logout" | "action";
    text: string;
    ip: string;
    device: string;
  }>;
};

const session = <T>(body: object) => adminRequest<T>("/api/admin/session", body);

export const adminSession = {
  status: () => session<{ authenticated: boolean; secondStep: boolean }>({ action: "status" }),
  login: (password: string, code: string) => session({ action: "login", password, code }),
  verify: (password: string) => session({ action: "verify", password }),
  overview: () => session<AdminSecurityOverview>({ action: "overview" }),
  end: (id: string) => session<AdminSecurityOverview>({ action: "end", id }),
  endOthers: () => session<AdminSecurityOverview>({ action: "endOthers" }),
  async logout() {
    await session({ action: "logout" });
    signedOut(false);
  },
};
