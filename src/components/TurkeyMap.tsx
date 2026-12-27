// Rough outline as [longitude, latitude]; only used to decide which dots fall on land.
const outline: [number, number][] = [
  [26.04, 40.73], [26.35, 41.0], [26.6, 41.35], [26.35, 41.7], [27.0, 42.05], [28.0, 42.0],
  [28.2, 41.5], [29.1, 41.25], [30.3, 41.2], [31.3, 41.15], [32.3, 41.75], [33.3, 42.0],
  [35.0, 42.05], [35.5, 41.65], [36.0, 41.7], [36.4, 41.25], [36.8, 41.35], [37.5, 41.05],
  [38.4, 40.95], [39.5, 41.05], [40.3, 41.0], [41.5, 41.5], [42.5, 41.45], [43.4, 41.15],
  [43.7, 40.7], [43.6, 40.15], [44.8, 39.7], [44.4, 39.4], [44.3, 37.9], [44.6, 37.2],
  [43.3, 37.3], [42.4, 37.1], [40.7, 37.1], [39.5, 36.7], [38.5, 36.9], [37.5, 36.7],
  [36.7, 36.8], [36.6, 36.3], [36.2, 35.9], [35.9, 36.0], [35.8, 36.35], [36.15, 36.65],
  [36.0, 36.9], [35.5, 36.6], [34.8, 36.75], [34.0, 36.25], [32.8, 36.05], [32.3, 36.25],
  [31.4, 36.75], [30.7, 36.85], [30.5, 36.35], [29.7, 36.15], [29.1, 36.4], [28.6, 36.75],
  [28.2, 36.65], [27.4, 36.7], [27.2, 37.4], [27.2, 38.0], [26.4, 38.2], [26.5, 38.5],
  [27.0, 38.45], [26.8, 38.75], [26.7, 39.3], [26.8, 39.55], [26.1, 39.5], [26.2, 40.0],
  [26.8, 40.4], [27.7, 40.35], [28.9, 40.4], [29.4, 40.75], [29.0, 41.0], [28.0, 41.0],
  [27.4, 40.65], [26.7, 40.4], [26.25, 40.1], [26.3, 40.3], [26.8, 40.6],
];
const onLand = (x: number, y: number) => {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, yi] = outline[i];
    const [xj, yj] = outline[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const place = (lon: number, lat: number) => ({
  x: Math.round((lon - 25.6) * 38.9 * 10) / 10,
  y: Math.round((42.4 - lat) * 50 * 10) / 10,
});

const dots: { x: number; y: number }[] = [];
for (let row = 0; row < 24; row++)
  for (let column = 0; column < 56; column++) {
    const lat = 42.2 - row * 0.28;
    const lon = 25.8 + (column + (row % 2) / 2) * 0.36;
    if (onLand(lon, lat)) dots.push(place(lon, lat));
  }

const cities: Record<string, { x: number; y: number }> = {
  İzmir: place(27.14, 38.42),
  Ankara: place(32.86, 39.93),
};
export const onMap = (city: string) => city in cities;

/** Türkiye drawn in dots. Cities in `active` light up; the others stay as small marks. */
export function TurkeyMap({ active }: { active: string[] }) {
  return (
    <svg
      className="sn-map"
      viewBox="-20 0 790 350"
      role="img"
      aria-label={`Türkiye haritası. Bu ay: ${active.join(", ")}`}
    >
      <g className="sn-dots">
        {dots.map((dot) => (
          <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r="4" />
        ))}
      </g>
      {Object.entries(cities).map(([city, { x, y }]) => (
        <g key={city} className="sn-city" data-on={active.includes(city)}>
          <circle className="sn-ring" cx={x} cy={y} r="26" />
          <circle className="sn-pin" cx={x} cy={y} r="13" />
          <text x={x + 24} y={y + 11}>
            {city}
          </text>
        </g>
      ))}
    </svg>
  );
}
