import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { demoEvents, mapsEmbed } from "@/lib/demo-events";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss, IG } from "@/components/DemoChrome";

// Demo only: events page in the new design. Live pages are unchanged.
export const Route = createFileRoute("/demo-etkinlikler")({
  head: () => createNoIndexSeo({ title: "notwork etkinlikler · demo", description: "notwork etkinlikler tasarım demosu", path: "/demo-etkinlikler" }),
  component: DemoEvents,
});



function EventMap() {
  const venues = [...new Map(demoEvents.map((e) => [e.maps, e])).values()];
  const [pick, setPick] = useState<string | null>(null);
  const chosen = venues.find((v) => v.maps === pick);
  return (
    <section className="tm">
      <h2>nerelerdeydik</h2>
      <div className="tm-wrap">
        <iframe
          title="notwork etkinlik konumları"
          src={chosen ? mapsEmbed(chosen.maps, 15) : mapsEmbed("Türkiye", 6)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <ul className="tm-list">
          <li><button type="button" className={!pick ? "on" : ""} onClick={() => setPick(null)}><b>Türkiye</b><span>Tüm konumlar</span></button></li>
          {venues.map((v) => {
            const here = demoEvents.filter((e) => e.maps === v.maps);
            return (
              <li key={v.maps}>
                <button type="button" className={pick === v.maps ? "on" : ""} onClick={() => setPick(v.maps)}>
                  <b>{v.venue}</b>
                  <span>{v.city} · {here.length} etkinlik</span>
                </button>
                <div className="tm-links">
                  {here.map((e) => <a key={e.id} href={`/demo-etkinlik/${e.id}`}>{e.long} · {e.name}</a>)}
                </div>
              </li>
            );
          })}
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
          {demoEvents.map((e) => (
            <a key={e.id} href={`/demo-etkinlik/${e.id}`} className="de-card">
              <div className="de-img" style={{ backgroundImage: `url(${e.cover})` }}>
                {e.video && (
                  <video src={e.video} muted loop playsInline preload="none" aria-hidden="true"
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
.tm-wrap{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:0;background:#fff;border:1px solid #0002}
.tm iframe{width:100%;height:100%;min-height:440px;border:0;filter:grayscale(.35) contrast(1.05);display:block}
.tm-list{list-style:none;margin:0;padding:0;display:grid;align-content:start;max-height:520px;overflow:auto;border-left:1px solid #0002}
.tm-list li{border-bottom:1px solid #0002}
.tm-list button{display:grid;width:100%;text-align:left;background:none;border:0;padding:14px 16px 6px;cursor:pointer;font:inherit;border-left:4px solid transparent}
.tm-list button.on{border-left-color:var(--blue);background:var(--paper)}
.tm-list b{font-family:var(--font-brand);font-size:22px;font-weight:400}
.tm-list span{font-size:12px;opacity:.65}
.tm-links{display:grid;padding:0 16px 12px 20px}
.tm-links a{font-size:13px;font-weight:700;padding:3px 0;text-decoration:underline;text-decoration-color:var(--blue);text-underline-offset:3px}
@media (max-width:820px){.tm-wrap{grid-template-columns:1fr}.tm iframe{min-height:300px;height:300px}.tm-list{border-left:0;border-top:1px solid #0002;max-height:none}}
@media (max-width:820px){.de-next{grid-template-columns:1fr}.de-next-actions{min-width:0}}
`;
