// Shared chrome for the new-design demo pages (/demo-anasayfa, /demo-etkinlikler, /demo-bilet…).
import { useEffect, useState } from "react";

export const IG = "https://www.instagram.com/notwork.ntw/";

const links = [
  { to: "/demo-etkinlikler", label: "etkinlikler", note: "Güncel ve geçmiş etkinlikler" },
  { to: "/demo-ecosystem", label: "ecosystem", note: "Konseptler · sahneye çık" },
  { to: "/demo-merch", label: "merch", note: "Sticker, anahtarlık, tişört, hoodie" },
];

export function DemoHeader() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => { removeEventListener("keydown", esc); document.documentElement.style.overflow = ""; };
  }, [open]);
  return (
    <header className="dh-top">
      <a href="/demo-anasayfa" className="dh-logo">
        <i /> notwork
      </a>
      <nav className="dh-nav-desk" aria-label="Ana menü">
        {links.map((l) => <a key={l.to} href={l.to}>{l.label.toUpperCase()}</a>)}
        <a href="https://chat.whatsapp.com/G096ufx4BgxLbqPfTnF0EE" target="_blank" rel="noreferrer" className="dh-wa-link">WA İZMİR</a>
        <a href="https://chat.whatsapp.com/CT7X148PDrXLOvcU6BDgVD" target="_blank" rel="noreferrer" className="dh-wa-link">WA ANKARA</a>
      </nav>
      <button type="button" className="dh-burger" aria-label={open ? "Menüyü kapat" : "Menü"} aria-expanded={open} aria-controls="dh-menu" onClick={() => setOpen(!open)}>
        <i aria-hidden="true" data-open={open} />
      </button>
      <div id="dh-menu" className="dh-menu" data-open={open} hidden={!open}>
        <nav aria-label="Mobil menü">
          {links.map((l, i) => (
            <a key={l.to} href={l.to} style={{ ["--i" as string]: i }}>
              <b>{l.label}</b>
              <small>{l.note}</small>
            </a>
          ))}
        </nav>
        <div className="dh-menu-foot">
          <div className="dh-wa">
            <a href="https://chat.whatsapp.com/G096ufx4BgxLbqPfTnF0EE" target="_blank" rel="noreferrer">WhatsApp İzmir</a>
            <a href="https://chat.whatsapp.com/CT7X148PDrXLOvcU6BDgVD" target="_blank" rel="noreferrer">WhatsApp Ankara</a>
          </div>
          <a className="dh-cta" href={IG} target="_blank" rel="noreferrer"><span>Yeni etkinlikler<small>Instagram'da duyuruluyor</small></span><em>@notwork.ntw →</em></a>
          <p>berk@notwork.me · armagan@notwork.me</p>
        </div>
      </div>
    </header>
  );
}

export function DemoFooter() {
  return (
    <footer className="dh-foot">
      <p className="dh-foot-words">
        <u>notwork</u> events ecosystem
      </p>
      <div className="dh-mails">
        <a href="mailto:berk@notwork.me">berk@notwork.me →</a>
        <a href="mailto:armagan@notwork.me">armagan@notwork.me →</a>
      </div>
      <small>© 2026 NOTWORK</small>
    </footer>
  );
}

export const demoCss = `
.dh{overflow-x:clip;--ink:#121212;--paper:#efede8;--blue:#2f9bf0;background:var(--paper);color:var(--ink);font-family:var(--font-sans);min-height:100svh}
.dh a{color:inherit;text-decoration:none}
.dh-top{position:sticky;top:0;z-index:50;display:flex;justify-content:space-between;align-items:center;min-height:52px;box-sizing:border-box;padding:10px 20px;border-bottom:1px solid #0002;font-weight:800;font-size:13px;background:var(--paper)}
.dh-burger{display:none;align-items:center;justify-content:center;width:36px;height:32px;background:none;color:var(--ink);border:0;padding:0;font:inherit;font-size:11px;font-weight:800;letter-spacing:.12em;cursor:pointer;line-height:1}
.dh-burger i{position:relative;width:22px;height:2px;background:var(--ink);transition:background .2s}
.dh-burger i::before,.dh-burger i::after{content:"";position:absolute;left:0;width:22px;height:2px;background:var(--ink);transition:transform .25s}
.dh-burger i::before{top:-7px}.dh-burger i::after{top:7px}
.dh-burger i[data-open=true]{background:transparent}
.dh-burger i[data-open=true]::before{transform:translateY(7px) rotate(45deg)}
.dh-burger i[data-open=true]::after{transform:translateY(-7px) rotate(-45deg)}
.dh-menu{position:fixed;inset:52px 0 0;background:var(--paper);z-index:49;display:flex;flex-direction:column;justify-content:space-between;padding:12px 20px 24px;overflow:auto}
.dh-menu[hidden]{display:none}
.dh-menu nav{display:grid}
.dh-menu nav a{display:grid;padding:16px 0;border-bottom:1px solid #0002}
.dh-menu nav b{font-family:var(--font-brand);font-weight:400;font-size:52px;line-height:.95}
.dh-menu nav small{font-size:12px;font-weight:600;opacity:.6;letter-spacing:0}
.dh-menu-foot{display:grid;gap:14px;margin-top:24px}
.dh-wa{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.dh-wa a{display:flex;align-items:center;justify-content:center;gap:6px;background:#25d366;color:#fff!important;padding:12px 8px;font-weight:800;font-size:13px}
.dh-wa a::before{content:"●";font-size:9px}
.dh-wa-link{color:#1a9e4b!important}
.dh-menu-foot p{font-size:12px;font-weight:600;opacity:.6;margin:0}
@media (prefers-reduced-motion:no-preference){.dh-menu nav a{animation:dh-in .45s calc(var(--i)*70ms) cubic-bezier(.2,.8,.2,1) both}@keyframes dh-in{from{opacity:0;transform:translateY(18px)}}}
.dh-cta{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff;color:var(--ink)!important;border:1.5px solid var(--ink);padding:10px 10px 10px 16px}
.dh-cta span{display:grid;font-family:var(--font-brand);font-size:18px;line-height:1.1}
.dh-cta small{font-family:var(--font-sans);font-size:11px;opacity:.7}
.dh-cta em{font-style:normal;color:#fff;background:var(--blue);padding:12px 14px;font-weight:800;font-size:13px;white-space:nowrap}
.dh-logo{display:flex;align-items:center;gap:8px;font-family:var(--font-brand);font-size:18px}
.dh-logo i{width:10px;height:10px;border-radius:50%;background:var(--ink)}
.dh-nav-desk{display:flex;gap:22px;font-size:11px;letter-spacing:.1em}
.dh-nav-desk a{position:relative;padding:4px 0}
.dh-nav-desk a::after{content:"";position:absolute;left:0;right:100%;bottom:0;height:2px;background:var(--blue);transition:right .2s}
.dh-nav-desk a:hover::after{right:0}
@media (max-width:820px){.dh-nav-desk{display:none}.dh-burger{display:flex}}
.dh-hero{display:grid;grid-template-columns:minmax(0,1fr) 340px;border-bottom:1px solid #0002}
.dh-title{display:flex;flex-direction:column;justify-content:center;gap:clamp(8px,2vw,28px);padding:clamp(20px,3vw,40px) clamp(20px,3vw,40px) clamp(20px,3vw,40px) clamp(28px,4vw,56px);border-right:1px solid #0002;min-width:0;overflow:hidden}
.dh-word{display:flex;font-family:var(--font-brand);font-size:clamp(96px,19vw,320px);line-height:.8;letter-spacing:-.02em;white-space:nowrap}
.dh-word+.dh-word{align-self:flex-start}
.dh-letter{color:transparent;background-size:cover;background-position:center;-webkit-background-clip:text;background-clip:text;padding:0 .04em;margin:0 -.03em}
.dh-side{display:grid;grid-template-rows:auto 1fr}
.dh-panel{padding:22px 20px;border-bottom:1px solid #0002;display:flex;flex-direction:column;gap:12px}
.dh-panel h2{font-family:var(--font-brand);font-size:34px;margin:0;line-height:1}
.dh-rule{height:6px;background:repeating-linear-gradient(90deg,#0004 0 2px,transparent 2px 5px)}
.dh-panel p{font-size:12px;line-height:1.45;margin:0}
.dh-lead{font-size:16px!important;font-weight:600}
.dh-soon{display:flex;gap:14px;align-items:center;border:1px solid #0002;background:#fff;padding:10px}
.dh-soon-badge{display:grid;place-items:center;width:72px;height:72px;background:var(--blue);color:#fff;font-family:var(--font-brand);font-size:20px;text-align:center;line-height:1;flex:none}
.dh-soon b{display:block;font-family:var(--font-brand);font-size:17px}
.dh-soon small{font-size:11px;opacity:.7}
.dh-btn{display:flex;align-items:center;justify-content:space-between;gap:12px;border:1.5px solid var(--ink);background:#fff;color:var(--ink)!important;padding:8px 8px 8px 14px;font-size:13px;font-weight:800;margin-top:auto;transition:transform .15s,box-shadow .15s}
.dh-btn::after{content:"→";display:grid;place-items:center;background:var(--blue);color:#fff;width:30px;height:30px;font-size:14px;flex:none}
.dh-btn:hover{transform:translateY(-2px);box-shadow:4px 4px 0 var(--blue)}
.dh-ticker{background:var(--blue);color:#fff;overflow:hidden;white-space:nowrap;font-size:11px;font-weight:800;letter-spacing:.08em;padding:8px 0}
.dh-ticker div{display:inline-flex;gap:28px;animation:dh-run 40s linear infinite}
.dh-ticker b{margin-left:28px}
@keyframes dh-run{to{transform:translateX(-33.33%)}}
@media (prefers-reduced-motion:reduce){.dh-ticker div{animation:none}}
.dh-net{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #0002}
.dh-net-copy{padding:clamp(24px,4vw,48px);display:flex;flex-direction:column;justify-content:center;gap:14px;background:#f7f6f2}
.dh-net-copy small{font-size:10px;font-weight:800;letter-spacing:.12em}
.dh-net-copy h2{font-family:var(--font-brand);font-size:clamp(34px,5vw,64px);line-height:1;margin:0}
.dh-net-copy p{max-width:420px;font-size:14px;margin:0}
.dh-pill{align-self:flex-start;display:flex;align-items:center;gap:14px;background:var(--blue);color:#fff!important;padding:8px 8px 8px 16px;font-weight:800;font-size:13px}
.dh-pill::after{content:"→";display:grid;place-items:center;background:#fff;color:var(--blue);width:32px;height:32px}
.dh-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--ink)}
.dh-grid video{width:100%;height:100%;aspect-ratio:4/3;object-fit:cover;filter:grayscale(1)}
.dh-grid img{width:100%;height:100%;aspect-ratio:4/3;object-fit:cover;filter:grayscale(1)}
.dh-foot{background:#0c0c0c;color:#fff;padding:clamp(28px,5vw,56px) clamp(20px,4vw,40px) 120px;display:flex;flex-direction:column;gap:22px}
.dh-foot-words{font-family:var(--font-brand);font-size:clamp(30px,5vw,64px);line-height:1;margin:0;display:flex;gap:.35em;flex-wrap:wrap}
.dh-mails{display:flex;gap:10px;flex-wrap:wrap}
.dh-mails a{border:1px solid #fff8;border-radius:999px;padding:8px 16px;font-size:13px}
.dh-foot small{font-size:10px;letter-spacing:.12em;opacity:.6}
.dh-eco{padding:clamp(28px,5vw,64px) clamp(20px,4vw,48px);display:grid;gap:28px;border-bottom:1px solid #0002}
.dh-eco-head small{font-size:10px;font-weight:800;letter-spacing:.12em}
.dh-eco-head h2{font-family:var(--font-brand);font-size:clamp(34px,5vw,60px);line-height:1;margin:6px 0 10px}
.dh-eco-head p{max-width:560px;font-size:14px;margin:0}
.dh-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.dh-card{background:#fff;border:1px solid #0002;padding:18px;display:flex;flex-direction:column;gap:10px}
.dh-card h3{font-family:var(--font-brand);font-size:26px;margin:0;line-height:1}
.dh-card p{font-size:13px;margin:0;flex:1}
.dh-tag{align-self:flex-start;background:var(--blue);color:#fff;font-size:10px;font-weight:800;letter-spacing:.12em;padding:4px 8px}
.dh-shop{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.dh-product{background:#fff;border:1px solid #0002;display:flex;flex-direction:column}
.dh-product img{width:100%;aspect-ratio:1;object-fit:cover;filter:grayscale(1)}
.dh-product div{padding:14px 16px 6px}
.dh-product h3{font-family:var(--font-brand);font-size:24px;margin:0}
.dh-product p{font-size:13px;margin:4px 0 8px}
.dh-price{font-size:12px;font-weight:800}
.dh-buy{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 16px 16px;background:var(--blue);color:#fff!important;padding:8px 8px 8px 16px;font-weight:800;font-size:13px;transition:transform .15s,box-shadow .15s}
.dh-buy::after{content:"→";display:grid;place-items:center;background:#fff;color:var(--blue);min-width:32px;height:32px;font-size:15px}
.dh-buy:hover{box-shadow:4px 4px 0 var(--ink)}
.dh-buy:hover{transform:translateY(-2px)}
@media (max-width:820px){
  .dh-hero{grid-template-columns:1fr}
  .dh-title{border-right:0;border-bottom:1px solid #0002}
  .dh-net{grid-template-columns:1fr}
}
`;
