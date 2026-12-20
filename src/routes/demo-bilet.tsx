import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss } from "@/components/DemoChrome";
import { mapsEmbed, upcomingEvents } from "@/lib/demo-events";

// Demo only: ticket page in the new design. No payment is taken; buttons lead to Instagram / e-mail.
export const Route = createFileRoute("/demo-bilet")({
  head: () => createNoIndexSeo({ title: "notwork bilet · demo", description: "notwork bilet sayfası tasarım demosu", path: "/demo-bilet" }),
  component: DemoTicket,
});

const flow = [
  ["20.00", "Kapılar açılıyor · kayıt ve Wordcloud"],
  ["20.30", "Match · birebir tanışma turları"],
  ["21.15", "Five · takımlarla problem masaları"],
  ["22.15", "Sahne ve kapanış"],
];

// Demo people for the Match section (illustration, not real registrations).
const people = [
  { name: "Deniz", title: "Ürün tasarımcısı", offer: "UX, prototipleme", img: "/brand/route-demo-deniz.jpg", score: 92 },
  { name: "Ece", title: "Kurucu · eğitim girişimi", offer: "Girişimcilik, ekip kurma", img: "/brand/route-demo-ece.jpg", score: 88 },
  { name: "Mert", title: "Yazılım geliştirici", offer: "Web, yapay zeka", img: "/brand/route-demo-mert.jpg", score: 85 },
];

function DemoTicket() {
  // Read ?etkinlik= on the client only, so the route adds nothing to the app's typed search params.
  const [etkinlik, setEtkinlik] = useState<string>();
  useEffect(() => setEtkinlik(new URLSearchParams(location.search).get("etkinlik") || undefined), []);
  const event = upcomingEvents.find((e) => e.id === etkinlik) || upcomingEvents[0];
  const [tier, setTier] = useState("tek");
  const chosen = event.tickets.find((t) => t.id === tier) || event.tickets[0];
  const order = `mailto:berk@notwork.me?subject=${encodeURIComponent(`Bilet · ${event.long} ${event.city} · ${chosen.name}`)}`;
  return (
    <main className="dh">
      <style>{demoCss + css}</style>
      <DemoHeader />
      <section className="dt-hero">
        <div className="dt-left">
          <div className="dt-poster">
            <div className="dt-track" aria-label="Görseller · kaydır">
              {event.media.map((src, i) =>
                src.endsWith(".mp4") ? (
                  <video key={src} className="dt-slide" src={src} poster={src.replace(".mp4", "-poster.jpg")} autoPlay={i === 0} muted loop playsInline preload={i === 0 ? "metadata" : "none"}
                    onMouseEnter={(e) => void e.currentTarget.play().catch(() => {})} />
                ) : (
                  <img key={src} className="dt-slide" src={src} alt="" loading={i === 0 ? "eager" : "lazy"} />
                ),
              )}
            </div>
            <span className="dh-tag dt-tag">{event.kind} · {event.city.toLocaleUpperCase("tr")}</span>
            <div className="dt-cap">
              <h1>{event.name}</h1>
              <p>{event.long} · {event.day} · {event.time} · {event.venue}</p>
            </div>
            <span className="dt-hint">kaydır →</span>
          </div>
          <div className="dh-ticker dt-ticker" aria-hidden="true">
            <div>
              {Array.from({ length: 3 }).flatMap((_, k) => event.ticker.map((t) => <span key={k + t}>{t} <b>↓</b></span>))}
            </div>
          </div>
        </div>
        <aside className="dt-buy">
          <div className="dt-tiers" role="radiogroup" aria-label="Bilet türü">
            {event.tickets.map((t) => (
              <button
                type="button"
                key={t.id}
                role="radio"
                aria-checked={tier === t.id}
                onClick={() => setTier(t.id)}
                className={tier === t.id ? "on" : ""}
              >
                <b>{t.name}</b>
                <small>{t.note}</small>
                <span>{t.price}</span>
              </button>
            ))}
          </div>
          <ul className="dt-perks">
            {chosen.perks.map((p) => (
              <li key={p}><span aria-hidden="true">{/bira|kahve/i.test(p) ? "🍺" : /match/i.test(p) ? "🤝" : "🎟️"}</span> {p}</li>
            ))}
          </ul>
          <a className="dh-buy dt-cta dt-beer" href={order}>{chosen.price === "Yakında" ? "Satışa çıkınca haber ver" : `Bilet al · ${chosen.price}`}</a>
          <a className="dt-stage" href="/demo-ecosystem#sahne">🎤 Sahnede hikayeni anlatmak ister misin? <b>Başvur</b></a>
          <a className="dt-group" href={`mailto:berk@notwork.me?subject=${encodeURIComponent("Grup bileti · " + event.long)}`}>Grup / kurumsal bilet için yaz</a>
        </aside>
      </section>


      <section className="dt-info">
        <div>
          <h2>akış</h2>
          <ol className="dt-flow">
            {flow.map(([time, what]) => (
              <li key={time}>
                <b>{time}</b>
                <span>{what}</span>
              </li>
            ))}
          </ol>
          <p className="dt-small">Saatler örnektir; kesin akış etkinlik duyurusunda paylaşılır.</p>
          <iframe className="dt-map" title={`${event.venue} konumu`} src={mapsEmbed(event.maps, event.maps === "Ankara" ? 11 : 15)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
        <div>
          <h2>nasıl işliyor</h2>
          <div className="dt-steps">
            <p><b>1</b> Biletini al, e-postana gelsin.</p>
            <p><b>2</b> Kapıda e-postanla giriş yap, profilini doldur.</p>
            <p><b>3</b> Match seni doğru insanlarla eşleştirsin; Five'ta takımınla üret.</p>
            <p><b>4</b> Sahnede başarısızlık hikayelerini dinliyorsunuz; sonra sohbet ve networking devam ediyor.</p>
          </div>
        </div>
      </section>
      <section className="dt-match">
        <div className="dt-match-copy">
          <small>MATCH</small>
          <h2>kiminle tanışacağını biliyorsun</h2>
          <p>Biletini aldıktan sonra kısa bir profil dolduruyorsun: ne yapıyorsun, neler paylaşabilirsin, ne arıyorsun. Etkinlik gecesi Match seni ortak noktası en güçlü kişilerle 3'lü gruplarda eşleştiriyor; tanışma isteği gönderip mesajlaşabiliyorsun.</p>
          <ol>
            <li><b>1</b> Profilini doldur</li>
            <li><b>2</b> Kayıtlı kişileri gör</li>
            <li><b>3</b> Eşleş, tanış, mesajlaş</li>
          </ol>
          <p className="dt-small">Son etkinlikte 84 kişi kayıtlıydı; 130 grup kuruldu, 390 farklı ikili tanıştı.</p>
        </div>
        <div className="dt-people" aria-label="Örnek kayıtlı kişiler">
          <div className="dt-people-head"><b>Kayıtlı kişiler</b><span>örnek görünüm</span></div>
          {people.map((p) => (
            <div key={p.name} className="dt-person">
              <img src={p.img} alt="" />
              <span><b>{p.name}</b><small>{p.title}</small><em>{p.offer}</em></span>
              <strong>%{p.score}</strong>
            </div>
          ))}
          <div className="dt-person dt-more"><span><b>+ etkinliğe kayıtlı diğerleri</b><small>Bilet alınca tüm liste açılır</small></span></div>
        </div>
      </section>

      <section className="dt-moments">
        <h2>geceden anlar</h2>
        <div className="dt-reel">
          {[
            ["/events/9-ekim/rene-lokal-1.mp4", "/events/9-ekim/rene-lokal-1-poster.jpg"],
            ["/events/17-eylul/alsancak-kosk.mp4", "/events/17-eylul/alsancak-kosk-poster.jpg"],
            ["/events/9-ekim/rene-lokal-2.mp4", "/events/9-ekim/rene-lokal-2-poster.jpg"],
            ["/events/9-ekim/notwork-roportaj.mp4", "/events/9-ekim/notwork-roportaj-poster.jpg"],
          ].map(([src, poster]) => (
            <video key={src} src={src} poster={poster} muted loop playsInline preload="none"
              onMouseEnter={(e) => void e.currentTarget.play().catch(() => {})}
              onMouseLeave={(e) => e.currentTarget.pause()}
              onClick={(e) => (e.currentTarget.paused ? void e.currentTarget.play().catch(() => {}) : e.currentTarget.pause())} />
          ))}
        </div>
      </section>
      <DemoFooter />
      <div className="dt-sticky">
        <span><b>{chosen.name} · {chosen.price}</b><small>{event.long} · {event.city}</small></span>
        <a href={order}>Bilet al</a>
      </div>
    </main>
  );
}

const css = `
.dt-hero{display:grid;grid-template-columns:minmax(0,1fr) 400px;border-bottom:1px solid #0002;align-items:start}
.dt-group{align-self:flex-end;font-size:11px;font-weight:700;opacity:.7;text-decoration:underline;text-underline-offset:3px;margin-top:2px}
.dt-group:hover{opacity:1}
.dt-left{min-width:0}
.dt-ticker{border-top:0}
.dt-track{position:absolute!important;inset:0;z-index:0!important;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;z-index:0}
.dt-track::-webkit-scrollbar{display:none}
.dt-slide{flex:0 0 100%;width:100%;height:100%;object-fit:cover;scroll-snap-align:start}
.dt-cap{position:relative;z-index:2;pointer-events:none}
.dt-hint{position:absolute!important;top:16px;right:16px;z-index:3;background:#fff;color:var(--ink);font-size:11px;font-weight:800;letter-spacing:.1em;padding:6px 10px;pointer-events:none}
.dt-tag{position:absolute!important;top:16px;left:16px;z-index:3}
.dt-beer::after{content:"🍺"!important;background:#fff!important;font-size:24px!important}
.dt-perks li{display:flex;gap:8px;align-items:center;font-size:15px;font-weight:600}
.dt-perks li span{display:grid;place-items:center;width:30px;height:30px;background:#fff;border:1.5px solid #0002;border-radius:50%;font-size:15px}
.dt-stage{display:flex;justify-content:space-between;gap:8px;align-items:center;background:#fff4c2;border:1.5px dashed #c9a400;padding:10px 12px;font-size:13px;font-weight:600}
.dt-stage b{color:var(--blue);white-space:nowrap}
.dt-cta{font-size:17px!important;padding:12px 12px 12px 20px!important;box-shadow:6px 6px 0 var(--ink)!important}
.dt-cta::after{min-width:44px!important;height:44px!important;font-size:20px!important}
@media (prefers-reduced-motion:no-preference){.dt-cta{animation:dt-glow 2.4s ease-in-out infinite}@keyframes dt-glow{50%{transform:translate(-2px,-2px);box-shadow:8px 8px 0 var(--ink)}}}
.dt-poster{aspect-ratio:4/5;max-height:86vh;width:100%;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(20px,4vw,48px);color:#fff}
.dt-video{position:absolute!important;inset:0;width:100%;height:100%;object-fit:cover}
.dt-poster::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(transparent 30%,rgba(0,0,0,.8))}
.dt-poster>:not(video){z-index:2}
.dt-moments{padding:0 clamp(20px,4vw,48px) clamp(28px,5vw,56px)}
.dt-moments h2{font-family:var(--font-brand);font-size:clamp(30px,4vw,48px);margin:0 0 16px}
.dt-reel{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(200px,1fr);gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px}
.dt-reel video{width:100%;aspect-ratio:9/14;object-fit:cover;background:#000;scroll-snap-align:start;cursor:pointer}
.dt-sticky{display:none}
@media (prefers-reduced-motion:no-preference){
  .dt-poster h1{animation:dt-up .7s cubic-bezier(.2,.8,.2,1) both}
  .dt-poster p{animation:dt-up .7s .12s cubic-bezier(.2,.8,.2,1) both}
  .dt-tiers button{transition:transform .2s,box-shadow .2s}
  .dt-tiers button.on{transform:translateY(-2px)}
  @keyframes dt-up{from{opacity:0;transform:translateY(24px)}}
}
.dt-poster>*{position:relative}
.dt-poster .dh-tag{position:absolute;top:20px;left:20px}
.dt-poster h1{font-family:var(--font-brand);font-size:clamp(64px,10vw,150px);line-height:.85;margin:0}
.dt-poster p{margin:8px 0 0;font-size:16px;font-weight:600}
.dt-hero>*{min-width:0}
.dt-buy{min-width:0;padding:24px 22px;display:flex;flex-direction:column;gap:12px;background:#fff;border-left:1px solid #0002}
.dt-buy>small{font-size:10px;font-weight:800;letter-spacing:.12em}
.dt-buy h2{font-family:var(--font-brand);font-size:38px;margin:0;line-height:1}
.dt-meta{font-size:13px;margin:0;opacity:.7}
.dt-tiers{display:grid;gap:8px}
.dt-tiers button{display:grid;grid-template-columns:1fr auto;text-align:left;border:1.5px solid #0002;background:var(--paper);padding:12px 14px;cursor:pointer;gap:2px 10px}
.dt-tiers button.on{border-color:var(--ink);background:#fff;box-shadow:4px 4px 0 var(--blue)}
.dt-tiers b{font-size:14px}
.dt-tiers small{grid-column:1;font-size:11px;opacity:.7}
.dt-tiers span{grid-row:1/3;grid-column:2;align-self:center;font-family:var(--font-brand);font-size:16px}
.dt-perks{list-style:none;margin:0;padding:0;font-size:13px;display:grid;gap:4px}
.dt-buy .dh-buy{margin:6px 0 0}
.dt-buy .dh-btn{margin:0;text-align:center}
.dt-info{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,4vw,56px);padding:clamp(28px,5vw,56px) clamp(20px,4vw,48px)}
.dt-info h2{font-family:var(--font-brand);font-size:clamp(30px,4vw,48px);margin:0 0 16px}
.dt-flow{list-style:none;margin:0;padding:0;display:grid;gap:0}
.dt-flow li{display:grid;grid-template-columns:70px 1fr;padding:12px 0;border-bottom:1px solid #0002;font-size:14px}
.dt-flow b{font-family:var(--font-brand);font-size:18px}
.dt-small{font-size:11px;opacity:.6}
.dt-steps{display:grid;gap:10px}
.dt-steps p{margin:0;display:flex;gap:12px;align-items:flex-start;font-size:14px;background:#fff;border:1px solid #0002;padding:12px}
.dt-steps b{display:grid;place-items:center;flex:none;width:26px;height:26px;background:var(--blue);color:#fff;font-family:var(--font-brand)}
.dt-map{width:100%;height:240px;border:1px solid #0002;margin-top:16px;filter:grayscale(.35)}
.dt-match{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,4vw,56px);padding:clamp(28px,5vw,64px) clamp(20px,4vw,48px);background:#fff;border-top:1px solid #0002;border-bottom:1px solid #0002}
.dt-match small{font-size:10px;font-weight:800;letter-spacing:.12em}
.dt-match h2{font-family:var(--font-brand);font-weight:400;font-size:clamp(32px,4.5vw,56px);line-height:1;margin:6px 0 12px}
.dt-match p{font-size:14px;line-height:1.55}
.dt-match ol{list-style:none;padding:0;margin:16px 0;display:grid;gap:8px}
.dt-match ol li{display:flex;gap:10px;align-items:center;font-weight:700;font-size:14px}
.dt-match ol b{display:grid;place-items:center;width:26px;height:26px;background:var(--blue);color:#fff;font-family:var(--font-brand);font-weight:400}
.dt-people{border:1.5px solid var(--ink);box-shadow:6px 6px 0 var(--blue);background:var(--paper);align-self:start}
.dt-people-head{display:flex;justify-content:space-between;align-items:baseline;padding:12px 14px;border-bottom:1px solid #0002;background:#fff}
.dt-people-head b{font-family:var(--font-brand);font-weight:400;font-size:22px}
.dt-people-head span{font-size:11px;opacity:.6}
.dt-person{display:flex;gap:12px;align-items:center;padding:12px 14px;border-bottom:1px solid #0002}
.dt-person img{width:48px;height:48px;border-radius:50%;object-fit:cover;flex:none}
.dt-person span{display:grid;flex:1;min-width:0}
.dt-person b{font-size:15px}
.dt-person small{font-size:12px;opacity:.7}
.dt-person em{font-style:normal;font-size:11px;font-weight:700;color:var(--blue)}
.dt-person strong{font-family:var(--font-brand);font-weight:400;font-size:22px}
.dt-more{border-bottom:0;opacity:.75}
@media (max-width:820px){
  .dt-match{grid-template-columns:1fr}
  .dt-hero,.dt-info{grid-template-columns:1fr}
  .dt-buy{border-left:0}
  .dt-poster{max-height:none}
  .dt-tiers{min-width:0}
  .dt-reel{grid-auto-columns:62%}
  .dt-sticky{display:flex;position:fixed;left:12px;right:12px;bottom:12px;z-index:40;align-items:center;justify-content:space-between;gap:12px;background:#fff;color:var(--ink);border:1.5px solid var(--ink);padding:10px 10px 10px 16px;box-shadow:4px 4px 0 var(--blue)}
  .dt-sticky span{display:grid}
  .dt-sticky b{font-family:var(--font-brand);font-size:18px}
  .dt-sticky small{font-size:11px;opacity:.7}
  .dt-sticky a{background:var(--blue);color:#fff;padding:12px 16px;font-weight:800;font-size:14px;white-space:nowrap}
}
`;
