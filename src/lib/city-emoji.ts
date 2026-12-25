const cities: Record<string, string> = { İzmir: "🌊", Ankara: "🏛️", Münih: "🥨" };

/** Drawn by the visitor's own device: Apple's set on iPhone and Mac. No city means every city. */
export const cityEmoji = (city: string | null) => (city ? (cities[city] ?? "📍") : "🌍");
