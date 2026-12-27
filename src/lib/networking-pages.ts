/** The pages people reach by searching for networking events in a place. The footer links to all of them. */
export const networkingPages = [
  {
    place: "Türkiye",
    label: "Türkiye networking etkinlikleri",
    path: "/turkiye-networking-etkinlikleri",
  },
  {
    place: "İzmir",
    label: "İzmir networking etkinlikleri",
    path: "/izmir-networking-etkinligi",
  },
  {
    place: "Ankara",
    label: "Ankara networking etkinlikleri",
    path: "/ankara-networking-etkinligi",
  },
  {
    place: "Münih",
    label: "Münih networking etkinlikleri",
    path: "/munih-networking-etkinligi",
  },
] as const;

export type NetworkingPlace = (typeof networkingPages)[number]["place"];

export const networkingPage = (place: NetworkingPlace) =>
  networkingPages.find((page) => page.place === place)!;

/** Search engines show a night under its city: notwork › Etkinlikler › Ankara networking etkinlikleri › notwork sahne. */
export function nightBreadcrumb(
  city: Exclude<NetworkingPlace, "Türkiye">,
  name: string,
  path: string,
): [name: string, path: string][] {
  const page = networkingPage(city);
  return [
    ["Etkinlikler", "/etkinlikler"],
    [page.label, page.path],
    [name, path],
  ];
}
