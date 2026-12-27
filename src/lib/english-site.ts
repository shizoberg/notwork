export const isEnglishPath = (path: string) => path === "/en" || path.startsWith("/en/") || path === "/de/en" || path.startsWith("/de/en/");

/** The past Munich event keeps its /de address, but its page is in Turkish. */
export const isGermanPath = (path: string) =>
  (path === "/de" || path.startsWith("/de/")) &&
  !isEnglishPath(path) &&
  path.replace(/\/$/, "") !== "/de/12-aralik";

const englishPaths: Record<string, string> = {
  "/profil": "/en/profile",
  "/duyurular": "/en/announcements",
  "/kvkk": "/en/privacy",
  "/acik-riza": "/en/consent",
  "/cerez-politikasi": "/en/cookies",
};

/** English address where one is still kept, otherwise the Turkish page. */
export const englishPath = (path: string) => englishPaths[path] ?? path;
