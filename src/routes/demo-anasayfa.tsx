import { createFileRoute } from "@tanstack/react-router";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss, IG } from "@/components/DemoChrome";

// Demo only: proposed new homepage design. The live homepage is unchanged.
export const Route = createFileRoute("/demo-anasayfa")({
  head: () => createNoIndexSeo({ title: "notwork · yeni tasarım demo", description: "notwork ana sayfa tasarım demosu", path: "/demo-anasayfa" }),
  component: DemoHome,
});

const ticker = ["GERÇEK İNSANLAR", "GERÇEK HİKÂYELER", "DOĞRU BAĞLANTILAR", "RÖPORTAJLAR", "NOTWORK GECELERİ", "SAHNEYE ÇIK"];
const MAIL = "berk@notwork.me";
const mail = (subject: string) => `mailto:${MAIL}?subject=${encodeURIComponent(subject)}`;
const concepts = [
  { name: "notwork sahne", text: "Başarısızlık hikâyeleri ve networking. Sahneye çık, hikâyeni anlat.", tag: "SAHNE" },
  { name: "notwork fast", text: "Hızlı networking: Match ile doğru insanlarla dakikalar içinde tanış.", tag: "FAST" },
  { name: "chill & chat", text: "Daha sakin, sohbet odaklı buluşmalar.", tag: "CHILL" },
  { name: "girişimciler", text: "Davetli girişimcilere özel kapalı etkinlik.", tag: "FOUNDERS" },
];
const merch = [
  { name: "Sticker pack", text: "notwork sticker seti", img: "/community/12.jpg" },
  { name: "Anahtarlık", text: "notwork anahtarlık", img: "/community/12.jpg" },
  { name: "Tişört", text: "NOT WORK baskılı tişört", img: "/community/3.jpg" },
  { name: "Hoodie", text: "notwork hoodie", img: "/community/18.jpg" },
];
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
            <a className="dh-btn" href="#ecosystem">Ekosisteme gir →</a>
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
          <a className="dh-pill" href="/on-basvuru">Erken erişim al →</a>
        </div>
        <div className="dh-grid">
          <video src="/community/community-roportaj.mp4" muted loop autoPlay playsInline preload="metadata" aria-hidden="true" />
          {grid.slice(1).map((src) => (
            <img key={src} src={src} alt="" loading="lazy" />
          ))}
        </div>
      </section>

      <section className="dh-eco" id="ecosystem">
        <div className="dh-eco-head">
          <small>ECOSYSTEM</small>
          <h2>konsept etkinlikler</h2>
          <p>Farklı formatlarda buluşmalar yapıyoruz. Kendi şirketinde, okulunda ya da topluluğunda bir notwork etkinliği istiyorsan bize yaz.</p>
        </div>
        <div className="dh-cards">
          {concepts.map((c) => (
            <article key={c.name} className="dh-card">
              <span className="dh-tag">{c.tag}</span>
              <h3>{c.name}</h3>
              <p>{c.text}</p>
              <a className="dh-btn" href={mail(`notwork etkinlik talebi · ${c.name}`)}>E-posta at →</a>
            </article>
          ))}
        </div>

        <div className="dh-eco-head">
          <small>MERCH</small>
          <h2>notwork merch</h2>
          <p>Etkinliklerde gördüğün ürünler. Sipariş için ürünü seç, e-postayla dönelim.</p>
        </div>
        <div className="dh-shop">
          {merch.map((m) => (
            <article key={m.name} className="dh-product">
              <img src={m.img} alt={m.name} loading="lazy" />
              <div>
                <h3>{m.name}</h3>
                <p>{m.text}</p>
                <span className="dh-price">Fiyat için sor</span>
              </div>
              <a className="dh-buy" href={mail(`Sipariş · ${m.name}`)}>Satın al →</a>
            </article>
          ))}
        </div>
      </section>

      <DemoFooter />
    </main>
  );
}

