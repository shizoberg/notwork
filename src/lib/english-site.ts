export const isEnglishPath = (path: string) => path === "/en" || path.startsWith("/en/") || path === "/de/en" || path.startsWith("/de/en/");

const englishPaths: Record<string, string> = {
  "/profil": "/en/profile",
  "/duyurular": "/en/announcements",
  "/kvkk": "/en/privacy",
  "/acik-riza": "/en/consent",
  "/cerez-politikasi": "/en/cookies",
};

/** English address where one is still kept, otherwise the Turkish page. */
export const englishPath = (path: string) => englishPaths[path] ?? path;
