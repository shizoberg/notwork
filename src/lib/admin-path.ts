const adminPages = ["/on-basvuru-admin", "/kulis-panel", "/launch-space-kontrol", "/ankara-19-notwork-admin", "/notwork-izmir", "/notwork-ankara", "/notwork-munih"];

/** Pages that show people's records or control an event: no trackers, strict response headers. */
export function isAdminPath(pathname: string) {
  return pathname.startsWith("/admin") || adminPages.includes(pathname.replace(/\/+$/, ""));
}
