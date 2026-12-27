import "@/launch-space.css";
// Sketch of Sosyal Sahne (İzmir) for Five: numbered tables and the two overflow meeting points.
// The participant's own meeting point is highlighted.
type Spot = { id: string; label: string; x: number; y: number; w: number; h: number };
const tables: Spot[] = [
  // Big table in the bottom-right corner: two groups can share it if needed.
  { id: "Masa 1", label: "1", x: 292, y: 222, w: 92, h: 58 },
    // First row: 2, 3, 4, then 5 and 6 side by side as one long table. Second row: 7–10.
  ...[2, 3, 4].map((n, i) => ({ id: `Masa ${n}`, label: String(n), x: 76 + i * 46, y: 56, w: 38, h: 32 })),
  { id: "Masa 5", label: "5", x: 214, y: 56, w: 38, h: 32 },
  { id: "Masa 6", label: "6", x: 252, y: 56, w: 38, h: 32 },
  ...[7, 8, 9, 10].map((n, i) => ({ id: `Masa ${n}`, label: String(n), x: 92 + i * 46, y: 150, w: 38, h: 32 })),
];
// Entrance is on the right wall next to table 1; overflow teams meet just inside it.
// Door meeting points are outside, beyond the entrance on the right wall.
const doorSpots: Spot[] = [
  { id: "Girişte kapıda sağ taraf", label: "Kapı sağ · dışarı", x: 404, y: 60, w: 90, h: 28 },
  { id: "Girişte kapıda sol taraf", label: "Kapı sol · dışarı", x: 404, y: 176, w: 90, h: 28 },
];
const barSpot: Spot = { id: "Bar önü", label: "Bar · 6 kişi", x: 16, y: 56, w: 44, h: 160 };

export function FloorPlan({ highlight = "", compact = false }: { highlight?: string; compact?: boolean }) {
  const mine = (id: string) => highlight.trim().toLocaleLowerCase("tr") === id.toLocaleLowerCase("tr");
  const spot = (s: Spot, door = false) => (
    <g key={s.id}>
      <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={door ? 12 : 6}
        fill={mine(s.id) ? "#c9a7ff" : door ? "#1f3a33" : "#3a2e22"} stroke={mine(s.id) ? "#fff" : door ? "#7ef0b4" : "#a07a52"} strokeWidth={mine(s.id) ? 3 : 1.2} />
      <text x={s.x + s.w / 2} y={s.y + s.h / 2 + 5} textAnchor="middle" fontSize={door ? 11 : 15} fontWeight={700} fill={mine(s.id) ? "#0d0e10" : "#f2f7fa"}>{s.label}</text>
    </g>
  );
  return (
    <figure className="ls-floorplan" style={{ margin: 0 }}>
      <svg viewBox="0 0 500 300" role="img" aria-label="Masaların konumları" style={{ width: "100%", height: "auto", display: "block" }}>
        <rect x="8" y="8" width="384" height="284" rx="14" fill="#14171f" stroke="#3b4352" />
        {/* Entrance on the right wall, next to table 1 */}
        <line x1="394" y1="96" x2="394" y2="170" stroke="#7ef0b4" strokeWidth="6" />
        <text x="388" y="110" textAnchor="middle" fontSize="9" fontWeight={700} fill="#7ef0b4" transform="rotate(90 388 110)">GİRİŞ</text>
        {/* Bar with the Sosyal Sahne column: also a 6-person meeting point */}
        <rect x={barSpot.x} y={barSpot.y} width={barSpot.w} height={barSpot.h} rx="8"
          fill={mine(barSpot.id) ? "#c9a7ff" : "#2b2433"} stroke={mine(barSpot.id) ? "#fff" : "#6b5b7a"} strokeWidth={mine(barSpot.id) ? 3 : 1.2} />
        <text x="38" y="136" textAnchor="middle" fontSize="11" fontWeight={700} fill={mine(barSpot.id) ? "#0d0e10" : "#d7c9e6"} transform="rotate(-90 38 136)">BAR · Sosyal Sahne · 6 kişi</text>
        {/* Stage: bottom centre, below tables 9 and 10 */}
        <rect x="140" y="250" width="140" height="38" rx="8" fill="#4a1a1f" stroke="#c2414f" />
        <rect x="146" y="284" width="128" height="4" fill="#e8eef2" />
        <text x="210" y="274" textAnchor="middle" fontSize="12" fontWeight={700} fill="#ffd1d6">SAHNE</text>
        {/* Outside area beyond the entrance */}
        <rect x="398" y="40" width="100" height="184" rx="10" fill="none" stroke="#3b4352" strokeDasharray="4 4" />
        <text x="448" y="34" textAnchor="middle" fontSize="9" fill="#9bb5c2">DIŞ ALAN</text>
        {tables.map((t) => spot(t))}
        {doorSpots.map((d) => spot(d, true))}
      </svg>
      {!compact && (
        <figcaption className="ls-caption" style={{ marginTop: 6 }}>
          Masalar 1–10 · Masa 1 büyük masa (2 grup sığar) · Bar önü (6 kişi) · Kapı sağ ve sol: girişten çıkınca dış alanda.
        </figcaption>
      )}
    </figure>
  );
}
