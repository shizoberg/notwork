import { createFileRoute } from "@tanstack/react-router";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss } from "@/components/DemoChrome";
import { upcomingEvents } from "@/lib/demo-events";

// Demo only: proposed new homepage design. The live homepage is unchanged.
export const Route = createFileRoute("/demo-anasayfa")({
  head: () => createNoIndexSeo({ title: "notwork · yeni tasarım demo", description: "notwork ana sayfa tasarım demosu", path: "/demo-anasayfa" }),
  component: DemoHome,
});

const ticker = ["GERÇEK İNSANLAR", "GERÇEK HİKAYELER", "DOĞRU BAĞLANTILAR", "RÖPORTAJLAR", "NOTWORK GECELERİ", "SAHNEYE ÇIK"];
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
      <style>{demoCss}</style>
      <DemoHeader />

      <section className="dh-hero">
        <div className="dh-title" aria-label="notwork">
          <PhotoWord word="not" photos={["/community/2.jpg", "/community/5.jpg", "/community/14.jpg"]} />
          <PhotoWord word="work" photos={["/community/20.jpg", "/community/9.jpg", "/community/16.jpg", "/community/22.jpg"]} />
        </div>
        <aside className="dh-side">
          <div className="dh-panel">
            <h2>events</h2>
            <div className="dh-rule" />
            <p>Etkinlik içi uygulamalarımızı kullanarak doğru insanlarla tanış, başarısızlık hikayelerini dinle. Bu network club'ın parçası ol.</p>
            {upcomingEvents.map((e) => (
              <a key={e.id} className="dh-soon" href={`/demo-bilet?etkinlik=${e.id}`}>
                <span className="dh-soon-badge">{e.date}</span>
                <span>
                  <b>{e.name}</b>
                  <small>{e.city} · {e.venue}</small>
                </span>
              </a>
            ))}
            <a className="dh-btn" href="/demo-etkinlikler">Tüm etkinlikler</a>
          </div>
          <div className="dh-panel">
            <h2>ecosystem</h2>
            <div className="dh-rule" />
            <p className="dh-lead">Fikirlerini hayata geçirmek için ortak bul. İnandığın fikirlere yardımcı ol.</p>
            <a className="dh-btn" href="/demo-ecosystem">Ekosisteme gir</a>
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
          <p>Etkinlikte tanıştığın kişi orada kalmıyor. Profilini aç, ne aradığını yaz, ağın büyüsün.</p>
          <a className="dh-pill" href="/demo-ecosystem">Ekosisteme katıl</a>
        </div>
        <div className="dh-grid">
          <video src="/community/community-roportaj.mp4" muted loop autoPlay playsInline preload="metadata" aria-hidden="true" />
          {grid.slice(1).map((src) => (
            <img key={src} src={src} alt="" loading="lazy" />
          ))}
        </div>
      </section>



      <DemoFooter />
    </main>
  );
}

