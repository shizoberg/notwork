const adminPages = ["/on-basvuru-admin", "/kulis-panel", "/launch-space-kontrol", "/ankara-19-notwork-admin"];

/** Pages that show people's records or control an event: no trackers, strict response headers. */
export function isAdminPath(pathname: string) {
  return pathname.startsWith("/admin") || adminPages.includes(pathname.replace(/\/+$/, ""));
}
