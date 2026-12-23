// People who came to each night since 14 July 2026. Past nights do not change, so the totals are
// written here instead of reading every record on each visit. Add a line after each event.
// Source: registrations opened on the day itself, without excluded, test or demo records.
// 14 July had no event app; its total is the sign-ups made that day on its networking page.
// 11 October leaves out 45 records opened through its old link on 22 November.
// 14 December (Ankara) is missing because its entry records were never collected.
export const eventAttendance: {
  dateIso: string;
  title: string;
  city: string;
  people: number;
}[] = [
  { dateIso: "2026-12-19", title: "notwork fast", city: "İzmir", people: 84 },
  { dateIso: "2026-12-12", title: "notwork sahne", city: "Münih", people: 39 },
  { dateIso: "2026-11-22", title: "notwork sahne", city: "İzmir", people: 109 },
  { dateIso: "2026-10-11", title: "notwork sahne", city: "İzmir", people: 94 },
  { dateIso: "2026-09-17", title: "notwork fast", city: "İzmir", people: 90 },
  { dateIso: "2026-08-21", title: "notwork sahne", city: "İzmir", people: 100 },
  { dateIso: "2026-07-14", title: "notwork sahne", city: "İzmir", people: 50 },
];
