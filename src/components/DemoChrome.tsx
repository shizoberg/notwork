// Shared chrome for the new-design demo pages (/demo-anasayfa, /demo-etkinlikler, /demo-bilet).
export const IG = "https://www.instagram.com/notwork.ntw/";

export function DemoHeader() {
  return (
    <header className="dh-top">
      <a href="/demo-anasayfa" className="dh-logo">
        <i /> notwork
      </a>
      <nav>
        <a href="/demo-etkinlikler">ETKİNLİKLER</a>
        <a href="/demo-bilet">BİLET</a>
        <a href="/demo-anasayfa#ecosystem">ECOSYSTEM</a>
      </nav>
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
.dh-top{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:1px solid #0002;font-weight:800;font-size:13px}
.dh-logo{display:flex;align-items:center;gap:8px;font-family:var(--font-brand);font-size:18px}
.dh-logo i{width:10px;height:10px;border-radius:50%;background:var(--ink)}
.dh-top nav{display:flex;gap:18px;font-size:11px;letter-spacing:.08em}
.dh-hero{display:grid;grid-template-columns:minmax(0,1fr) 340px;border-bottom:1px solid #0002}
.dh-title{display:flex;flex-direction:column;justify-content:center;gap:clamp(8px,2vw,28px);padding:clamp(20px,3vw,40px) clamp(20px,3vw,40px) clamp(20px,3vw,40px) clamp(28px,4vw,56px);border-right:1px solid #0002;min-width:0;overflow:hidden}
.dh-word{display:flex;font-family:var(--font-brand);font-size:clamp(96px,19vw,320px);line-height:.8;letter-spacing:-.02em;white-space:nowrap}
.dh-word+.dh-word{align-self:flex-end}
.dh-letter{color:transparent;background-size:cover;background-position:center;-webkit-background-clip:text;background-clip:text;padding:0 .04em;margin:0 -.03em}
.dh-side{display:grid;grid-template-rows:auto 1fr}
.dh-panel{padding:22px 20px;border-bottom:1px solid #0002;display:flex;flex-direction:column;gap:12px}
.dh-panel h2{font-family:var(--font-brand);font-size:34px;margin:0;line-height:1}
.dh-rule{height:6px;background:repeating-linear-gradient(90deg,#0004 0 2px,transparent 2px 5px)}
.dh-panel p{font-size:12px;line-height:1.45;margin:0}
.dh-lead{font-size:16px!important;font-weight:600}
.dh-soon{display:flex;gap:14px;align-items:center;border:1px solid #0002;background:#fff;padding:10px}
.dh-soon-badge{display:grid;place-items:center;width:84px;height:84px;background:var(--blue);color:#fff;font-family:var(--font-brand);font-size:22px;flex:none}
.dh-soon b{display:block;font-family:var(--font-brand);font-size:17px}
.dh-soon small{font-size:11px;opacity:.7}
.dh-btn{border:1.5px solid var(--ink);padding:10px 12px;font-size:12px;font-weight:700;margin-top:auto;background:#fff}
.dh-btn:hover{background:var(--ink);color:#fff}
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
.dh-pill{align-self:flex-start;background:var(--blue);color:#fff!important;padding:10px 18px;border-radius:999px;font-weight:700;font-size:13px}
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
.dh-buy{margin:10px 16px 16px;background:var(--ink);color:#fff!important;text-align:center;padding:12px;font-weight:800;font-size:13px}
.dh-buy:hover{background:var(--blue)}
@media (max-width:820px){
  .dh-hero{grid-template-columns:1fr}
  .dh-title{border-right:0;border-bottom:1px solid #0002}
  .dh-net{grid-template-columns:1fr}
}
`;
