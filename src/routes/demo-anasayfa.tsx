import { createFileRoute } from "@tanstack/react-router";
import { createNoIndexSeo } from "@/lib/seo";

// Demo only: proposed new homepage design. The live homepage is unchanged.
export const Route = createFileRoute("/demo-anasayfa")({
  head: () => createNoIndexSeo({ title: "notwork · yeni tasarım demo", description: "notwork ana sayfa tasarım demosu", path: "/demo-anasayfa" }),
  component: DemoHome,
});

const IG = "https://www.instagram.com/notwork.ntw/";
const ticker = ["GERÇEK İNSANLAR", "GERÇEK HİKÂYELER", "DOĞRU BAĞLANTILAR", "İZMİR", "RÖPORTAJLAR", "NOTWORK GECELERİ", "SAHNEYE ÇIK"];
const grid = ["/community/3.jpg", "/community/7.jpg", "/community/12.jpg", "/community/18.jpg"];

// Each letter carries its own event photo, as in the reference design.
function PhotoWord({ word, photos }: { word: string; photos: string[] }) {
  return (
    <span className="dh-word">
      {[...word].map((ch, i) => (
        <span
          key={i}
          className="dh-letter"
          style={{ backgroundImage: `linear-gradient(rgba(25,60,90,.28),rgba(25,60,90,.28)), url(${photos[i % photos.length]})` }}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

function DemoHome() {
  return (
    <main className="dh">
      <style>{css}</style>
      <header className="dh-top">
        <a href="/demo-anasayfa" className="dh-logo">
          <i /> notwork
        </a>
        <nav>
          <a href={IG} target="_blank" rel="noreferrer">ETKİNLİKLER</a>
          <a href="/on-basvuru">ECOSYSTEM</a>
        </nav>
      </header>

      <section className="dh-hero">
        <div className="dh-title" aria-label="notwork">
          <PhotoWord word="not" photos={["/community/2.jpg", "/community/5.jpg", "/community/14.jpg"]} />
          <PhotoWord word="work" photos={["/community/20.jpg", "/community/9.jpg", "/community/16.jpg", "/community/22.jpg"]} />
        </div>
        <aside className="dh-side">
          <div className="dh-panel">
            <h2>events</h2>
            <div className="dh-rule" />
            <p>Etkinlik içi uygulamalarımızı kullanarak doğru insanlarla tanış, başarısızlık hikâyelerini dinle. Bu network club'ın parçası ol.</p>
            <a className="dh-soon" href={IG} target="_blank" rel="noreferrer">
              <span className="dh-soon-badge">SOON</span>
              <span>
                <b>Yeni etkinlikler yakında</b>
                <small>Tarihler için @notwork.ntw</small>
              </span>
            </a>
            <a className="dh-btn" href={IG} target="_blank" rel="noreferrer">Instagram'da takip et →</a>
          </div>
          <div className="dh-panel">
            <h2>ecosystem</h2>
            <div className="dh-rule" />
            <p className="dh-lead">Fikirlerini hayata geçirmek için ortak bul. İnandığın fikirlere yardımcı ol.</p>
            <a className="dh-btn" href="/on-basvuru">Ekosisteme gir →</a>
          </div>
        </aside>
      </section>

      <div className="dh-ticker" aria-hidden="true">
        <div>
          {[...ticker, ...ticker, ...ticker].map((t, i) => (
            <span key={i}>{t} <b>↓</b></span>
          ))}
        </div>
      </div>

      <section className="dh-net">
        <div className="dh-net-copy">
          <small>ECOSYSTEM // YAKINDA</small>
          <h2>bir oda değil, bir ağ</h2>
          <p>Etkinlikte tanıştığın kişi orada kalmıyor. Profilini aç, ne aradığını yaz, İzmir'deki ağın büyüsün.</p>
          <a className="dh-pill" href="/on-basvuru">Erken erişim al →</a>
        </div>
        <div className="dh-grid">
          {grid.map((src) => (
            <img key={src} src={src} alt="" loading="lazy" />
          ))}
        </div>
      </section>

      <footer className="dh-foot">
        <p className="dh-foot-words">
          <u>notwork</u> events ecosystem
        </p>
        <div className="dh-mails">
          <a href="mailto:berk@notwork.me">berk@notwork.me →</a>
          <a href="mailto:armagan@notwork.me">armagan@notwork.me →</a>
        </div>
        <small>© 2026 NOTWORK // İZMİR</small>
      </footer>
    </main>
  );
}

const css = `
.dh{--ink:#121212;--paper:#efede8;--blue:#2f9bf0;background:var(--paper);color:var(--ink);font-family:var(--font-sans);min-height:100svh}
.dh a{color:inherit;text-decoration:none}
.dh-top{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:1px solid #0002;font-weight:800;font-size:13px}
.dh-logo{display:flex;align-items:center;gap:8px;font-family:var(--font-brand);font-size:18px}
.dh-logo i{width:10px;height:10px;border-radius:50%;background:var(--ink)}
.dh-top nav{display:flex;gap:18px;font-size:11px;letter-spacing:.08em}
.dh-hero{display:grid;grid-template-columns:minmax(0,1fr) 340px;border-bottom:1px solid #0002}
.dh-title{display:flex;flex-direction:column;justify-content:center;gap:clamp(8px,2vw,28px);padding:clamp(16px,3vw,40px);border-right:1px solid #0002;min-width:0;overflow:hidden}
.dh-word{display:flex;font-family:var(--font-brand);font-size:clamp(120px,22vw,360px);line-height:.8;letter-spacing:-.02em;white-space:nowrap}
.dh-word+.dh-word{align-self:flex-end}
.dh-letter{color:transparent;background-size:cover;background-position:center;-webkit-background-clip:text;background-clip:text;padding:0 .01em}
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
.dh-grid img{width:100%;height:100%;aspect-ratio:4/3;object-fit:cover;filter:grayscale(1)}
.dh-foot{background:#0c0c0c;color:#fff;padding:clamp(28px,5vw,56px) clamp(20px,4vw,40px) 120px;display:flex;flex-direction:column;gap:22px}
.dh-foot-words{font-family:var(--font-brand);font-size:clamp(30px,5vw,64px);line-height:1;margin:0;display:flex;gap:.35em;flex-wrap:wrap}
.dh-mails{display:flex;gap:10px;flex-wrap:wrap}
.dh-mails a{border:1px solid #fff8;border-radius:999px;padding:8px 16px;font-size:13px}
.dh-foot small{font-size:10px;letter-spacing:.12em;opacity:.6}
@media (max-width:820px){
  .dh-hero{grid-template-columns:1fr}
  .dh-title{border-right:0;border-bottom:1px solid #0002}
  .dh-net{grid-template-columns:1fr}
}
`;
