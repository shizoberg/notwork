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
          <a className="dh-buy" href="/demo-bilet">Bilet sayfası →</a>
          <a className="dh-btn" href={IG} target="_blank" rel="noreferrer">@notwork.ntw →</a>
        </div>
      </section>

      <div className="dh-ticker" aria-hidden="true">
        <div>
          {Array.from({ length: 3 }).flatMap((_, k) =>
            ["SAHNE", "FAST", "CHILL & CHAT", "CLASSIC", "GİRİŞİMCİLER"].map((t) => (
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
@media (max-width:820px){.de-next{grid-template-columns:1fr}.de-next-actions{min-width:0}}
`;
