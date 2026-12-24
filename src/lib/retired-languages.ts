/** The site is Turkish only. These German and English pages stay because people hold direct links
 * to them: past Munich tickets, member profiles and cards, password resets and legal texts. */
const kept =
  /^\/(de\/(12-aralik|en\/12-december|datenschutz|einwilligung|cookies|mitteilungen|profil|u\/)|en\/(privacy|consent|cookies|announcements|profile|u\/))/;

const turkish: Record<string, string> = {
  events: "/etkinlikler",
  "en/events": "/etkinlikler",
  live: "/etkinlikler",
  networking: "/networking",
  community: "/networking",
  merch: "/merch",
  sponsor: "/sponsor",
  vortrag: "/sunum-yukle",
  speak: "/sunum-yukle",
  "ueber-notwork": "/notwork-nedir",
  about: "/notwork-nedir",
  dokumentation: "/dokumantasyon",
  documentation: "/dokumantasyon",
  registrieren: "/profil?mode=register",
  register: "/profil?mode=register",
  "4-dezember": "/22-kasim",
  "4-december": "/22-kasim",
  "22-november": "/22-kasim",
};

/** Turkish address for a removed German or English page, or undefined when the page stays. */
export function turkishPathFor(pathname: string) {
  if (kept.test(pathname)) return undefined;
  const page = pathname.replace(/^\/(de|en)\/?/, "").replace(/\/$/, "");
  return turkish[page] ?? (/^archiv/.test(page) ? "/etkinlikler" : "/");
}
