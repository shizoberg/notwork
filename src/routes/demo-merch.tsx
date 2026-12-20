import { createFileRoute } from "@tanstack/react-router";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss } from "@/components/DemoChrome";

// Demo only: merch page. No payment; "Satın al" opens an order e-mail.
export const Route = createFileRoute("/demo-merch")({
  head: () => createNoIndexSeo({ title: "notwork merch · demo", description: "notwork merch tasarım demosu", path: "/demo-merch" }),
  component: DemoMerch,
});

const order = (name: string) => `mailto:berk@notwork.me?subject=${encodeURIComponent("Sipariş · " + name)}`;
const merch = [
  { name: "Sticker pack", text: "notwork sticker seti", img: "/community/12.jpg" },
  { name: "Anahtarlık", text: "notwork anahtarlık", img: "/community/12.jpg" },
  { name: "Tişört", text: "NOT WORK baskılı tişört", img: "/community/3.jpg" },
  { name: "Hoodie", text: "notwork hoodie", img: "/community/18.jpg" },
];

function DemoMerch() {
  return (
    <main className="dh">
      <style>{demoCss + css}</style>
      <DemoHeader />
      <section className="mh-hero">
        <h1>merch</h1>
        <div className="dh-rule" />
        <p>Etkinliklerde gördüğün ürünler. Ürünü seç, sipariş e-postanı gönder; sana dönelim.</p>
      </section>
      <section className="mh-shop">
        {merch.map((m) => (
          <article key={m.name} className="dh-product">
            <img src={m.img} alt={m.name} loading="lazy" />
            <div>
              <h3>{m.name}</h3>
              <p>{m.text}</p>
              <span className="dh-price">Fiyat için sor</span>
            </div>
            <a className="dh-buy" href={order(m.name)}>Satın al →</a>
          </article>
        ))}
      </section>
      <DemoFooter />
    </main>
  );
}

const css = `
.mh-hero{padding:clamp(28px,5vw,64px) clamp(20px,4vw,48px) 24px;display:grid;gap:14px;border-bottom:1px solid #0002}
.mh-hero h1{font-family:var(--font-brand);font-size:clamp(72px,13vw,190px);line-height:.85;margin:0}
.mh-hero p{max-width:520px;font-size:15px;margin:0}
.mh-shop{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;padding:clamp(28px,5vw,56px) clamp(20px,4vw,48px)}
@media (max-width:820px){.mh-shop{grid-template-columns:1fr 1fr;gap:10px}.dh-product h3{font-size:18px}.dh-buy{margin:8px 10px 10px;padding:10px;font-size:12px}}
`;
