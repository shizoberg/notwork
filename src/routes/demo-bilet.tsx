import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss, IG } from "@/components/DemoChrome";

// Demo only: ticket page in the new design. No payment is taken; buttons lead to Instagram / e-mail.
export const Route = createFileRoute("/demo-bilet")({
  head: () => createNoIndexSeo({ title: "notwork bilet · demo", description: "notwork bilet sayfası tasarım demosu", path: "/demo-bilet" }),
  component: DemoTicket,
});

const tiers = [
  { id: "early", name: "Erken kayıt", note: "İlk duyurudan sonraki ilk biletler", perks: ["Etkinliğe giriş", "Match ile eşleşme", "Five takım oyunu"] },
  { id: "standard", name: "Standart", note: "Genel katılım", perks: ["Etkinliğe giriş", "Match ile eşleşme", "Five takım oyunu"] },
  { id: "merch", name: "Bilet + merch", note: "Bilet ve notwork sticker pack", perks: ["Etkinliğe giriş", "Match ve Five", "Sticker pack hediye"] },
];
const flow = [
  ["20.00", "Kapılar açılıyor · kayıt ve Wordcloud"],
  ["20.30", "Match · birebir tanışma turları"],
  ["21.15", "Five · takımlarla problem masaları"],
  ["22.15", "Sahne ve kapanış"],
];

function DemoTicket() {
  const [tier, setTier] = useState("early");
  const chosen = tiers.find((t) => t.id === tier)!;
  return (
    <main className="dh">
      <style>{demoCss + css}</style>
      <DemoHeader />
      <section className="dt-hero">
        <div className="dt-poster">
          <video className="dt-video" src="/events/9-ekim/classic-son-video.mp4" poster="/events/9-ekim/classic-son-video-poster.jpg" autoPlay muted loop playsInline preload="metadata" />
          <span className="dh-tag">FAST</span>
          <h1>notwork fast</h1>
          <p>Hızlı networking gecesi</p>
        </div>
        <aside className="dt-buy">
          <small>BİLET</small>
          <h2>Tarih yakında</h2>
          <p className="dt-meta">Mekân ve saat duyuruyla birlikte paylaşılacak.</p>
          <div className="dh-rule" />
          <div className="dt-tiers" role="radiogroup" aria-label="Bilet türü">
            {tiers.map((t) => (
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
                <span>Yakında</span>
              </button>
            ))}
          </div>
          <ul className="dt-perks">
            {chosen.perks.map((p) => (
              <li key={p}>✓ {p}</li>
            ))}
          </ul>
          <a className="dh-buy" href={IG} target="_blank" rel="noreferrer">Satışa çıkınca haber ver</a>
          <a className="dh-btn" href={`mailto:berk@notwork.me?subject=${encodeURIComponent("Bilet · " + chosen.name)}`}>Grup / kurumsal bilet için e-posta at</a>
        </aside>
      </section>

      <div className="dh-ticker" aria-hidden="true">
        <div>
          {Array.from({ length: 3 }).flatMap((_, k) =>
            ["MATCH", "FIVE", "WORDCLOUD", "SAHNE", "DOĞRU BAĞLANTILAR"].map((t) => (
              <span key={k + t}>{t} <b>↓</b></span>
            )),
          )}
        </div>
      </div>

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
        </div>
        <div>
          <h2>nasıl işliyor</h2>
          <div className="dt-steps">
            <p><b>1</b> Biletini al, e-postana gelsin.</p>
            <p><b>2</b> Kapıda e-postanla giriş yap, profilini doldur.</p>
            <p><b>3</b> Match seni doğru insanlarla eşleştirsin; Five'ta takımınla üret.</p>
            <p><b>4</b> Telegram'da @notworkntwbot'a e-postanı yaz, tanışma isteklerin telefonuna gelsin.</p>
          </div>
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
        <span><b>{chosen.name}</b><small>Satış yakında</small></span>
        <a href={IG} target="_blank" rel="noreferrer">Haber ver</a>
      </div>
    </main>
  );
}

const css = `
.dt-hero{display:grid;grid-template-columns:minmax(0,1fr) 400px;border-bottom:1px solid #0002}
.dt-poster{min-height:clamp(420px,70vh,640px);position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(20px,4vw,48px);color:#fff}
.dt-video{position:absolute!important;inset:0;width:100%;height:100%;object-fit:cover}
.dt-poster::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(transparent 30%,rgba(0,0,0,.8))}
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
@media (max-width:820px){
  .dt-hero,.dt-info{grid-template-columns:1fr}
  .dt-buy{border-left:0}
  .dt-poster{min-height:72svh}
  .dt-tiers{min-width:0;grid-auto-flow:column;grid-auto-columns:78%;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 4px 10px;margin:0 -4px}
  .dt-tiers button{scroll-snap-align:start}
  .dt-reel{grid-auto-columns:62%}
  .dt-sticky{display:flex;position:fixed;left:12px;right:12px;bottom:12px;z-index:40;align-items:center;justify-content:space-between;gap:12px;background:#fff;color:var(--ink);border:1.5px solid var(--ink);padding:10px 10px 10px 16px;box-shadow:4px 4px 0 var(--blue)}
  .dt-sticky span{display:grid}
  .dt-sticky b{font-family:var(--font-brand);font-size:18px}
  .dt-sticky small{font-size:11px;opacity:.7}
  .dt-sticky a{background:var(--blue);color:#fff;padding:12px 16px;font-weight:800;font-size:14px;white-space:nowrap}
}
`;
