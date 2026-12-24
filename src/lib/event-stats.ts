/** Counts taken from the event records, shown as they are. Never round them up.
    "people" are guests who registered in the event app on the day; walk-ins without it are not included. */
export type EventStats = {
  people: number;
  matchGroups?: number;
  /** Different pairs that met in a Match group. */
  matchPairs?: number;
  fiveTeams?: number;
  fiveVotes?: number;
  /** Average of the public reviews, with how many there are. */
  rating?: { average: number; reviews: number };
};

export const eventStats = {
  "2026-12-19": { people: 84, matchGroups: 130, matchPairs: 390, fiveTeams: 14, fiveVotes: 116 },
  "2026-12-12": { people: 39 },
  "2026-11-22": { people: 109 },
  "2026-10-11": { people: 94 },
  "2026-09-17": { people: 90, rating: { average: 4.6, reviews: 13 } },
  "2026-08-21": { people: 100, rating: { average: 4.9, reviews: 47 } },
} satisfies Record<string, EventStats>;

const labels = {
  tr: {
    heading: "gecenin rakamları",
    people: "kayıtlı katılımcı",
    groups: "Match grubu",
    pairs: "farklı eşleşme",
    teams: "Five takımı",
    votes: "Five oyu",
    rating: (reviews: number) => `5 üzerinden, ${reviews} yorum`,
  },
  en: {
    heading: "the night in numbers",
    people: "registered guests",
    groups: "Match groups",
    pairs: "different pairs matched",
    teams: "Five teams",
    votes: "Five votes",
    rating: (reviews: number) => `out of 5, ${reviews} reviews`,
  },
  de: {
    heading: "der Abend in Zahlen",
    people: "registrierte Gäste",
    groups: "Match-Gruppen",
    pairs: "verschiedene Paare",
    teams: "Five-Teams",
    votes: "Five-Stimmen",
    rating: (reviews: number) => `von 5, ${reviews} Bewertungen`,
  },
};

export function statRows(stats: EventStats, language: keyof typeof labels) {
  const text = labels[language];
  const rows: [value: string, label: string][] = [[String(stats.people), text.people]];
  const add = (value: number | undefined, label: string) => {
    if (value !== undefined) rows.push([String(value), label]);
  };
  add(stats.matchGroups, text.groups);
  add(stats.matchPairs, text.pairs);
  add(stats.fiveTeams, text.teams);
  add(stats.fiveVotes, text.votes);
  if (stats.rating)
    rows.push([
      stats.rating.average.toLocaleString(language, { minimumFractionDigits: 1 }),
      text.rating(stats.rating.reviews),
    ]);
  return { heading: text.heading, rows };
}
