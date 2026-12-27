export type AttendedEvent = { id: string; title: string; venue: string; href: string };

/** Past events a member can say they attended. The sign-up form, the profile and the server share this list. */
export const attendedEvents: AttendedEvent[] = [
  { id: "19-aralik-2026", title: "19 Aralık 2026", venue: "Sosyal Sahne · İzmir", href: "/19-aralik" },
  { id: "19-aralik-ankara-2026", title: "19 Aralık 2026", venue: "Ankara", href: "/etkinlikler" },
  { id: "14-aralik-2026", title: "14 Aralık 2026", venue: "Atılım Üniversitesi · Ankara", href: "/14-aralik" },
  { id: "12-aralik-2026-de", title: "12 Aralık 2026", venue: "Kulturhaus Milbertshofen · Münih", href: "/de/12-aralik" },
  { id: "22-kasim-2026", title: "22 Kasım 2026", venue: "Rene Lokal · İzmir", href: "/22-kasim" },
  // Planned for 9 October and held on the 11th; records keep the first id.
  { id: "9-ekim-2026", title: "11 Ekim 2026", venue: "Rene Lokal · İzmir", href: "/11-ekim" },
  { id: "17-eylul-2026", title: "17 Eylül 2026", venue: "Köşk Alsancak · İzmir", href: "/17-eylul" },
  { id: "21-agustos-2026", title: "21 Ağustos 2026", venue: "Rene Lokal · Bornova", href: "/21agustos" },
  { id: "14-temmuz-2026", title: "14 Temmuz 2026", venue: "Mahall Bomonti · İzmir", href: "/14temmuz" },
  { id: "22-mayis-2026", title: "22 Mayıs 2026", venue: "İstinye Art · İzmir", href: "/etkinlikler" },
  { id: "10-nisan-2026", title: "10 Nisan 2026", venue: "İstinye Art · İzmir", href: "/etkinlikler" },
  { id: "8-mart-2026", title: "13 Mart 2026", venue: "İstinye Art · İzmir", href: "/etkinlikler" },
  { id: "10-subat-2026", title: "10 Şubat 2026", venue: "İstinye Art · İzmir", href: "/etkinlikler" },
  { id: "16-ocak-2026", title: "16 Ocak 2026", venue: "İstinye Art · İzmir", href: "/etkinlikler" },
  { id: "8-aralik-2025", title: "4 Aralık 2025", venue: "İstinye Art · İzmir", href: "/etkinlikler" },
];

/** Check-ins store the registry id ("evt_19_aralik_2026"), the sign-up form stores the slug. */
export const attendedEventSlug = (eventId: string) =>
  eventId.startsWith("evt_") ? eventId.slice(4).replaceAll("_", "-") : eventId;

export function getAttendedEvent(eventId: string): AttendedEvent {
  const id = attendedEventSlug(eventId);
  return (
    attendedEvents.find((event) => event.id === id) || {
      id,
      title: id.replaceAll("-", " "),
      venue: "Notwork etkinliği",
      href: "/etkinlikler",
    }
  );
}
