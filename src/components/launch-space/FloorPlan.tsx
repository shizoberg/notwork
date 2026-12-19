// Sketch of Sosyal Sahne (İzmir) for Five: numbered tables and the two overflow meeting points.
// The participant's own meeting point is highlighted.
type Spot = { id: string; label: string; x: number; y: number; w: number; h: number };
const tables: Spot[] = [
  { id: "Masa 1", label: "1", x: 292, y: 118, w: 84, h: 34 },
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n, i) => ({
    id: `Masa ${n}`,
    label: String(n),
    x: 82 + (i % 3) * 68,
    y: 74 + Math.floor(i / 3) * 62,
    w: 50,
    h: 30,
  })),
];
const doorSpots: Spot[] = [
  { id: "Girişte kapıda sağ taraf", label: "Kapı sağ", x: 300, y: 24, w: 70, h: 24 },
  { id: "Girişte kapıda sol taraf", label: "Kapı sol", x: 150, y: 24, w: 70, h: 24 },
];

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
      <svg viewBox="0 0 400 300" role="img" aria-label="Masaların konumları" style={{ width: "100%", height: "auto", display: "block" }}>
        <rect x="8" y="8" width="384" height="284" rx="14" fill="#14171f" stroke="#3b4352" />
        {/* Glass front and entrance */}
        <line x1="8" y1="10" x2="392" y2="10" stroke="#e15bd2" strokeWidth="3" opacity=".7" />
        <rect x="232" y="4" width="56" height="10" fill="#14171f" />
        <text x="260" y="40" textAnchor="middle" fontSize="10" fill="#9bb5c2">GİRİŞ</text>
        <path d="M252 14 L260 26 L268 14" fill="none" stroke="#9bb5c2" strokeWidth="1.5" />
        {/* Bar with the Sosyal Sahne column */}
        <rect x="16" y="56" width="44" height="160" rx="8" fill="#2b2433" stroke="#6b5b7a" />
        <text x="38" y="140" textAnchor="middle" fontSize="11" fill="#d7c9e6" transform="rotate(-90 38 140)">BAR · Sosyal Sahne</text>
        {/* Stage with red carpet and screen */}
        <rect x="286" y="182" width="98" height="98" rx="8" fill="#4a1a1f" stroke="#c2414f" />
        <rect x="376" y="186" width="6" height="90" fill="#e8eef2" />
        <text x="335" y="236" textAnchor="middle" fontSize="12" fontWeight={700} fill="#ffd1d6">SAHNE</text>
        {tables.map((t) => spot(t))}
        {doorSpots.map((d) => spot(d, true))}
      </svg>
      {!compact && (
        <figcaption className="ls-caption" style={{ marginTop: 6 }}>
          Masalar 1–10 · Sığmayan gruplar: girişte kapının sağ ve sol tarafı.
        </figcaption>
      )}
    </figure>
  );
}
