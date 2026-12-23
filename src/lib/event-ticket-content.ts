export const eventPageContent: Record<
  string,
  {
    contentId: string;
    contentName: string;
    value?: number;
    currency?: "TRY" | "EUR";
  }
> = {
  "/17-ocak": {contentId:"notwork-sahne-2027-01-17-izmir",contentName:"notwork sahne · İzmir",value:850},
  "/20-ocak": {contentId:"notwork-sahne-2027-01-20-ankara",contentName:"notwork sahne · Ankara",value:600},
  "/23-ocak": {contentId:"notwork-kulis-2027-01-23",contentName:"notwork kulis",value:600},
  "/de/12-aralik": {contentId:"notwork-sahne-de-2026-12-12",contentName:"notwork sahne · München · 12 December",value:9.90,currency:"EUR"},
  "/de/en/12-december": {contentId:"notwork-sahne-de-2026-12-12",contentName:"notwork sahne · München · 12 December",value:9.90,currency:"EUR"},
  "/19-aralik": {
    contentId: "notwork-fast-2026-12-19",
    contentName: "notwork Fast · 19 Aralık 2026",
    value: 450,
  },
  "/22-kasim": {
    contentId: "notwork-sahne-2026-11-22",
    contentName: "notwork Sahne · 22 Kasım 2026",
    value: 600,
  },
  "/14temmuz": {
    contentId: "notwork-14-temmuz",
    contentName: "notwork · 14 Temmuz 2026",
  },
  "/21agustos": {
    contentId: "notwork-21-agustos-rene-lokal",
    contentName: "notwork · 21 Ağustos 2026",
  },
  "/17-eylul": {
    contentId: "notwork-chill-chat-2026-09-17",
    contentName: "notwork Fast · 17 Eylül 2026",
    value: 450,
  },
  "/9-ekim": {
    contentId: "notwork-sahne-2026-10-11",
    contentName: "notwork Sahne · 11 Ekim 2026",
    value: 600,
  },
  "/11-ekim": {
    contentId: "notwork-sahne-2026-10-11",
    contentName: "notwork Sahne · 11 Ekim 2026",
    value: 600,
  },
};
