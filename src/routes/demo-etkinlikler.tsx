import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss } from "@/components/DemoChrome";
import { demoEvents, mapsEmbed, upcomingEvents } from "@/lib/demo-events";

// Demo only: events page in the new design. Live pages are unchanged.
export const Route = createFileRoute("/demo-etkinlikler")({
  head: () => createNoIndexSeo({ title: "notwork etkinlikler · demo", description: "notwork etkinlikler tasarım demosu", path: "/demo-etkinlikler" }),
  component: DemoEvents,
});

function Upcoming() {
  const [pick, setPick] = useState(upcomingEvents[0].id);
  const chosen = upcomingEvents.find((e) => e.id === pick)!;
  return (
    <section className="up">
      <h2>yaklaşan etkinlikler</h2>
      <div className="up-cards">
        {upcomingEvents.map((e) => (
          <article key={e.id} className={`up-card${pick === e.id ? " on" : ""}`} onMouseEnter={() => setPick(e.id)}>
            <div className="up-img" style={{ backgroundImage: `url(${e.cover})` }}>
              <span className="dh-tag">{e.kind} · {e.city.toLocaleUpperCase("tr")}</span>
            </div>
            <div className="up-body">
              <div className="de-date"><b>{e.date}</b><small>{e.day}</small></div>
              <div>
                <h3>{e.name}</h3>
                <p>{e.city} · {e.venue}</p>
                <p className="up-price">{e.tickets[0].price === "Yakında" ? "Biletler yakında" : `${e.tickets[0].price}'den başlayan biletler`}</p>
              </div>
            </div>
            <a className="dh-buy" href={`/demo-bilet?etkinlik=${e.id}`}>Bilet al</a>
          </article>
        ))}
      </div>
      <div className="up-map">
        <iframe title="Yaklaşan etkinliklerin konumu" src={mapsEmbed(chosen.maps, chosen.maps === "Ankara" ? 11 : 15)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        <ol className="up-list">
          {upcomingEvents.map((e) => (
            <li key={e.id}>
              <button type="button" className={pick === e.id ? "on" : ""} onClick={() => setPick(e.id)}>
                <b>{e.long}</b>
                <span>{e.name} · {e.city} · {e.venue}</span>
              </button>
              <a href={`/demo-bilet?etkinlik=${e.id}`}>Bilet sayfası</a>
            </li>
          ))}
        </ol>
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
        <p>Doğru insanlarla tanış, başarısızlık hikâyelerini dinle, sahneye çık.</p>
      </section>
      <Upcoming />
      <div className="dh-ticker" aria-hidden="true">
        <div>
          {Array.from({ length: 3 }).flatMap((_, k) =>
            ["17 OCAK · İZMİR", "20 OCAK · ANKARA", "SAHNE", "FAST", "CLASSIC", "CREATIVE"].map((t) => <span key={k + t}>{t} <b>↓</b></span>),
          )}
        </div>
      </div>
      <section className="de-list">
        <h2>geçmiş etkinlikler</h2>
        <div className="de-grid">
          {demoEvents.map((e) => (
            <a key={e.id} href={`/demo-etkinlik/${e.id}`} className="de-card">
              <div className="de-img" style={{ backgroundImage: `url(${e.cover})` }}>
                <span className="dh-tag">{e.kind}</span>
                {e.video && (
                  <video src={e.video} muted loop playsInline preload="none" aria-hidden="true"
                    onMouseEnter={(v) => void v.currentTarget.play().catch(() => {})}
                    onMouseLeave={(v) => v.currentTarget.pause()} />
                )}
              </div>
              <div className="de-body">
                <div className="de-date"><b>{e.date}</b><small>{e.year}</small></div>
                <div><h3>{e.name}</h3><p>{e.city} · {e.venue}</p></div>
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
.de-hero h1{font-family:var(--font-brand);font-weight:400;font-size:clamp(80px,14vw,200px);line-height:.85;margin:0}
.de-hero p{max-width:560px;font-size:15px;margin:0}
.up{padding:clamp(28px,5vw,56px) clamp(20px,4vw,48px)}
.up h2,.de-list h2{font-family:var(--font-brand);font-weight:400;font-size:clamp(30px,4vw,52px);margin:0 0 20px}
.up-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}
.up-card{background:#fff;border:1.5px solid #0002;display:flex;flex-direction:column;transition:border-color .2s,box-shadow .2s}
.up-card.on{border-color:var(--ink);box-shadow:5px 5px 0 var(--blue)}
.up-img{aspect-ratio:16/9;background-size:cover;background-position:center;position:relative}
.up-img .dh-tag{position:absolute;left:12px;top:12px}
.up-body{display:flex;gap:14px;padding:14px 16px 0;align-items:center}
.up-body h3{font-family:var(--font-brand);font-weight:400;font-size:26px;margin:0;line-height:1}
.up-body p{font-size:13px;margin:4px 0 0}
.up-price{font-weight:800}
.up-map{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);margin-top:18px;background:#fff;border:1px solid #0002}
.up-map iframe{width:100%;min-height:380px;height:100%;border:0;filter:grayscale(.35);display:block}
.up-list{list-style:none;margin:0;padding:0;border-left:1px solid #0002}
.up-list li{border-bottom:1px solid #0002;padding-bottom:10px}
.up-list button{display:grid;width:100%;text-align:left;background:none;border:0;border-left:4px solid transparent;padding:14px 16px 4px;font:inherit;cursor:pointer}
.up-list button.on{border-left-color:var(--blue);background:var(--paper)}
.up-list b{font-family:var(--font-brand);font-weight:400;font-size:22px}
.up-list span{font-size:12px;opacity:.7}
.up-list a{margin-left:20px;font-size:13px;font-weight:800;text-decoration:underline;text-decoration-color:var(--blue);text-underline-offset:3px}
.de-list{padding:clamp(28px,5vw,56px) clamp(20px,4vw,48px)}
.de-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.de-card{background:#fff;border:1px solid #0002;display:flex;flex-direction:column;transition:transform .2s;min-width:0}
.de-card:hover{transform:translateY(-3px)}
.de-img{aspect-ratio:4/3;background-size:cover;background-position:center;filter:grayscale(1);position:relative}
.de-card:hover .de-img{filter:none}
.de-img .dh-tag{position:absolute;left:12px;top:12px;z-index:1}
.de-img video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.de-body{display:flex;gap:14px;padding:14px 16px;align-items:center}
.de-date{display:grid;text-align:center;border-right:1px solid #0002;padding-right:14px;flex:none}
.de-date b{font-family:var(--font-brand);font-weight:400;font-size:22px;line-height:1}
.de-date small{font-size:10px;opacity:.6}
.de-body h3{font-family:var(--font-brand);font-weight:400;font-size:22px;margin:0;line-height:1}
.de-body p{font-size:12px;margin:4px 0 0;opacity:.7}
@media (max-width:820px){
  .up-map{grid-template-columns:1fr}.up-map iframe{min-height:280px}.up-list{border-left:0;border-top:1px solid #0002}
  .de-grid{grid-auto-flow:column;grid-auto-columns:80%;grid-template-columns:none;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}
  .de-card{scroll-snap-align:start}.de-img{filter:none}
}
`;
