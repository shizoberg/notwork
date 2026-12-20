import { createFileRoute } from "@tanstack/react-router";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss, IG } from "@/components/DemoChrome";

// Demo only: events page in the new design. Live pages are unchanged.
export const Route = createFileRoute("/demo-etkinlikler")({
  head: () => createNoIndexSeo({ title: "notwork etkinlikler · demo", description: "notwork etkinlikler tasarım demosu", path: "/demo-etkinlikler" }),
  component: DemoEvents,
});

const past = [
  { date: "19 ARA", year: "2026", name: "notwork fast", kind: "FAST", venue: "Sosyal Sahne · Folkart Time", img: "/community/7.jpg", to: "/19-aralik" },
  { date: "14 ARA", year: "2026", name: "notwork sahne", kind: "SAHNE", venue: "Atılım Üniversitesi", img: "/community/5.jpg", to: "/14-aralik" },
  { date: "22 KAS", year: "2026", name: "notwork sahne", kind: "SAHNE", venue: "Rene Lokal", img: "/community/14.jpg", to: "/22-kasim" },
  { date: "09 EKİ", year: "2026", name: "notwork classic", kind: "CLASSIC", venue: "Rene Lokal", img: "/events/9-ekim/classic-son-video-poster.jpg", video: "/events/9-ekim/classic-son-video.mp4", to: "/9-ekim" },
  { date: "17 EYL", year: "2026", name: "chill & chat", kind: "CHILL", venue: "Köşk Alsancak", img: "/events/17-eylul/alsancak-kosk-poster.jpg", video: "/events/17-eylul/alsancak-kosk.mp4", to: "/17-eylul" },
  { date: "21 AĞU", year: "2026", name: "notwork", kind: "CLASSIC", venue: "House of Rene Lokal", img: "/community/25.jpg", to: "/21agustos" },
];

// Simplified outline of Türkiye (lon/lat projected), enough to place our event cities.
const TR = "M21 119 L52 46 L125 26 L182 76 L281 86 L400 33 L499 23 L556 73 L645 96 L775 92 L832 59 L926 79 L936 119 L998 175 L972 231 L967 284 L998 343 L874 346 L749 366 L645 370 L577 363 L569 416 L541 432 L536 376 L468 370 L385 412 L333 389 L260 366 L250 406 L182 383 L125 370 L88 356 L86 297 L36 271 L62 198 L26 191 L31 152 Z";
const px = (lon: number) => (lon - 25.6) * 52;
const py = (lat: number) => (42.4 - lat) * 66;
const places = [
  { city: "İzmir", lon: 27.14, lat: 38.42, venues: ["Sosyal Sahne · Folkart Time", "Rene Lokal", "House of Rene Lokal", "Köşk Alsancak"], count: 5 },
  { city: "Ankara", lon: 32.86, lat: 39.93, venues: ["Atılım Üniversitesi"], count: 1 },
];

function EventMap() {
  return (
    <section className="tm">
      <h2>nerelerdeydik</h2>
      <div className="tm-wrap">
        <svg viewBox="0 0 1010 430" role="img" aria-label="Türkiye haritası: İzmir ve Ankara'daki notwork etkinlik noktaları">
          <path d={TR} className="tm-land" />
          {places.map((p) => (
            <g key={p.city} transform={`translate(${px(p.lon)} ${py(p.lat)})`}>
              <circle r="34" className="tm-pulse" />
              <circle r="13" className="tm-dot" />
              <text x="22" y="-16" className="tm-city">{p.city}</text>
              <text x="22" y="16" className="tm-count">{p.count} etkinlik</text>
            </g>
          ))}
        </svg>
        <ul className="tm-list">
          {places.map((p) => (
            <li key={p.city}>
              <b>{p.city}</b>
              {p.venues.map((v) => <span key={v}>📍 {v}</span>)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function DemoEvents() {
  return (
    <main className="dh">
      <style>{demoCss + css}</style>
      <DemoHeader />
      <section className="de-hero">
        <h1>events</h1>
        <div className="dh-rule" />
        <p>Doğru insanlarla tanış, başarısızlık hikâyelerini dinle, sahneye çık. Her format farklı bir buluşma.</p>
      </section>

      <section className="de-next">
        <span className="dh-soon-badge">SOON</span>
        <div>
          <small>SIRADAKİ ETKİNLİK</small>
          <h2>Yeni tarihler yakında</h2>
          <p>Duyurular önce Instagram'da. Takip et, biletler açıldığında ilk sen haberdar ol.</p>
        </div>
        <div className="de-next-actions">
          <a className="dh-buy" href="/demo-bilet">Bilet sayfası</a>
          <a className="dh-btn" href={IG} target="_blank" rel="noreferrer">@notwork.ntw</a>
        </div>
      </section>

      <div className="dh-ticker" aria-hidden="true">
        <div>
          {Array.from({ length: 3 }).flatMap((_, k) =>
            ["SAHNE", "FAST", "CLASSIC", "CREATIVE"].map((t) => (
              <span key={k + t}>{t} <b>↓</b></span>
            )),
          )}
        </div>
      </div>

      <section className="de-list">
        <h2>geçmiş etkinlikler</h2>
        <div className="de-grid">
          {past.map((e) => (
            <a key={e.to} href={e.to} className="de-card">
              <div className="de-img" style={{ backgroundImage: `url(${e.img})` }}>
                {"video" in e && e.video && (
                  <video src={e.video as string} muted loop playsInline preload="none" aria-hidden="true"
                    onMouseEnter={(v) => void v.currentTarget.play().catch(() => {})}
                    onMouseLeave={(v) => v.currentTarget.pause()} />
                )}
                <span className="dh-tag">{e.kind}</span>
              </div>
              <div className="de-body">
                <div className="de-date">
                  <b>{e.date}</b>
                  <small>{e.year}</small>
                </div>
                <div>
                  <h3>{e.name}</h3>
                  <p>{e.venue}</p>
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>
      <EventMap />
      <DemoFooter />
    </main>
  );
}

const css = `
.de-hero{padding:clamp(28px,5vw,64px) clamp(20px,4vw,48px) 24px;display:grid;gap:14px;border-bottom:1px solid #0002}
.de-hero h1{font-family:var(--font-brand);font-size:clamp(80px,14vw,200px);line-height:.85;margin:0}
.de-hero p{max-width:560px;font-size:15px;margin:0}
.de-next{display:grid;grid-template-columns:auto 1fr auto;gap:22px;align-items:center;padding:24px clamp(20px,4vw,48px);background:#fff;border-bottom:1px solid #0002}
.de-next small{font-size:10px;font-weight:800;letter-spacing:.12em}
.de-next h2{font-family:var(--font-brand);font-size:clamp(28px,4vw,44px);margin:4px 0 6px;line-height:1}
.de-next p{margin:0;font-size:13px;max-width:460px}
.de-next-actions{display:grid;gap:8px;min-width:200px}
.de-next-actions .dh-buy{margin:0}
.de-list{padding:clamp(28px,5vw,56px) clamp(20px,4vw,48px)}
.de-list h2{font-family:var(--font-brand);font-size:clamp(30px,4vw,52px);margin:0 0 20px}
.de-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.de-card{background:#fff;border:1px solid #0002;display:flex;flex-direction:column;transition:transform .2s}
.de-card:hover{transform:translateY(-3px)}
.de-img{aspect-ratio:4/3;background-size:cover;background-position:center;filter:grayscale(1);position:relative}
.de-card:hover .de-img{filter:none}
.de-img .dh-tag{position:absolute;left:12px;top:12px;z-index:1}
.de-img video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
@media (max-width:820px){.de-grid{grid-auto-flow:column;grid-auto-columns:80%;grid-template-columns:none;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}.de-card{scroll-snap-align:start}.de-img{filter:none}}
.de-body{display:flex;gap:14px;padding:14px 16px;align-items:center}
.de-date{display:grid;text-align:center;border-right:1px solid #0002;padding-right:14px}
.de-date b{font-family:var(--font-brand);font-size:22px;line-height:1}
.de-date small{font-size:10px;opacity:.6}
.de-body h3{font-family:var(--font-brand);font-size:22px;margin:0;line-height:1}
.de-body p{font-size:12px;margin:4px 0 0;opacity:.7}
.tm{padding:0 clamp(20px,4vw,48px) clamp(28px,5vw,56px)}
.tm h2{font-family:var(--font-brand);font-size:clamp(30px,4vw,52px);margin:0 0 20px}
.tm-wrap{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:20px;align-items:center;background:#fff;border:1px solid #0002;padding:clamp(12px,3vw,28px)}
.tm svg{width:100%;height:auto;display:block}
.tm-land{fill:var(--paper);stroke:var(--ink);stroke-width:2.5;stroke-linejoin:round}
.tm-dot{fill:var(--blue);stroke:#fff;stroke-width:3}
.tm-pulse{fill:var(--blue);opacity:.18}
@media (prefers-reduced-motion:no-preference){.tm-pulse{animation:tm-p 2.2s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes tm-p{from{transform:scale(.4);opacity:.45}to{transform:scale(1.4);opacity:0}}}
.tm-city{font-family:var(--font-brand);font-size:clamp(30px,6vw,40px);fill:var(--ink)}
.tm-count{font-size:clamp(18px,4vw,22px);font-weight:700;fill:var(--ink);opacity:.6}
.tm-list{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.tm-list li{display:grid;gap:4px;border-left:4px solid var(--blue);padding-left:12px}
.tm-list b{font-family:var(--font-brand);font-size:24px;font-weight:400}
.tm-list span{font-size:13px}
@media (max-width:820px){.tm-wrap{grid-template-columns:1fr}.tm-city{font-size:64px}.tm-count{font-size:34px}}
@media (max-width:820px){.de-next{grid-template-columns:1fr}.de-next-actions{min-width:0}}
`;
