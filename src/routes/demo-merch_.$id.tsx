import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss } from "@/components/DemoChrome";
import { merch } from "@/lib/demo-merch";

// Demo only: a merch product page. Orders open an e-mail with the chosen size and quantity.
export const Route = createFileRoute("/demo-merch_/$id")({
  loader: ({ params }) => {
    const item = merch.find((m) => m.id === params.id);
    if (!item) throw notFound();
    return item;
  },
  head: ({ params }) => createNoIndexSeo({ title: `notwork merch · ${params.id} · demo`, description: "notwork merch ürün sayfası demosu", path: `/demo-merch/${params.id}` }),
  component: Product,
});

function Product() {
  const m = Route.useLoaderData();
  const [img, setImg] = useState(0);
  const [size, setSize] = useState(m.sizes?.[1] || "");
  const [qty, setQty] = useState(1);
  const order = `mailto:berk@notwork.me?subject=${encodeURIComponent(`Sipariş · ${m.name}${size ? " · " + size : ""} · ${qty} adet`)}`;
  return (
    <main className="dh">
      <style>{demoCss + css}</style>
      <DemoHeader />
      <a href="/demo-merch" className="pp-back">← merch</a>
      <section className="pp">
        <div className="pp-gallery">
          <div className="pp-main"><img src={m.images[img]} alt={m.name} /></div>
          {m.images.length > 1 && (
            <div className="pp-thumbs">
              {m.images.map((src, i) => (
                <button key={src + i} type="button" className={i === img ? "on" : ""} onClick={() => setImg(i)} aria-label={`Görsel ${i + 1}`}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="pp-info">
          <small>NOTWORK MERCH</small>
          <h1>{m.name}</h1>
          <p className="pp-price">Fiyat için sor</p>
          <p>{m.text}</p>
          {m.sizes && (
            <div className="pp-opt">
              <b>Beden</b>
              <div>{m.sizes.map((s) => <button key={s} type="button" className={s === size ? "on" : ""} onClick={() => setSize(s)}>{s}</button>)}</div>
            </div>
          )}
          <div className="pp-opt">
            <b>Adet</b>
            <div className="pp-qty">
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Azalt">−</button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty(Math.min(20, qty + 1))} aria-label="Arttır">+</button>
            </div>
          </div>
          <a className="dh-buy" href={order}>Sipariş ver</a>
          <ul>{m.details.map((d) => <li key={d}>✓ {d}</li>)}</ul>
          <p className="pp-note">Sipariş e-postanı aldıktan sonra fiyat ve teslimat için sana dönüyoruz. Etkinlikte teslim de mümkün.</p>
        </div>
      </section>
      <section className="pp-more">
        <h2>diğer ürünler</h2>
        <div>
          {merch.filter((x) => x.id !== m.id).map((x) => (
            <a key={x.id} href={`/demo-merch/${x.id}`}>
              <img src={x.images[0]} alt="" loading="lazy" />
              <b>{x.name}</b>
            </a>
          ))}
        </div>
      </section>
      <DemoFooter />
    </main>
  );
}

const css = `
.pp-back{display:inline-block;margin:16px clamp(20px,4vw,48px) 0;font-size:12px;font-weight:800;letter-spacing:.08em}
.pp{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(20px,4vw,56px);padding:16px clamp(20px,4vw,48px) clamp(28px,5vw,56px)}
.pp-main{aspect-ratio:4/5;background:#fff;border:1px solid #0002;overflow:hidden}
.pp-main img{width:100%;height:100%;object-fit:cover}
.pp-thumbs{display:flex;gap:8px;margin-top:8px}
.pp-thumbs button{width:72px;aspect-ratio:1;padding:0;border:2px solid transparent;background:none;cursor:pointer}
.pp-thumbs button.on{border-color:var(--blue)}
.pp-thumbs img{width:100%;height:100%;object-fit:cover}
.pp-info{display:flex;flex-direction:column;gap:12px;min-width:0}
.pp-info small{font-size:10px;font-weight:800;letter-spacing:.12em}
.pp-info h1{font-family:var(--font-brand);font-weight:400;font-size:clamp(48px,7vw,96px);line-height:.9;margin:0}
.pp-price{font-family:var(--font-brand);font-size:26px;margin:0;color:var(--blue)}
.pp-info p{font-size:15px;line-height:1.55;margin:0}
.pp-opt{display:grid;gap:8px}
.pp-opt b{font-size:12px;letter-spacing:.06em}
.pp-opt>div{display:flex;gap:8px;flex-wrap:wrap}
.pp-opt button{min-width:46px;height:42px;border:1.5px solid #0003;background:#fff;font:inherit;font-weight:800;cursor:pointer}
.pp-opt button.on{border-color:var(--ink);box-shadow:3px 3px 0 var(--blue)}
.pp-qty{align-items:center}
.pp-qty span{min-width:30px;text-align:center;font-weight:800}
.pp-info .dh-buy{margin:6px 0 0}
.pp-info ul{list-style:none;margin:0;padding:0;font-size:13px;display:grid;gap:4px}
.pp-note{font-size:12px!important;opacity:.65}
.pp-more{padding:0 clamp(20px,4vw,48px) clamp(28px,5vw,56px)}
.pp-more h2{font-family:var(--font-brand);font-weight:400;font-size:clamp(28px,4vw,44px);margin:0 0 14px}
.pp-more>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.pp-more a{display:grid;gap:6px;background:#fff;border:1px solid #0002;padding-bottom:10px}
.pp-more img{width:100%;aspect-ratio:4/5;object-fit:cover}
.pp-more b{font-family:var(--font-brand);font-weight:400;font-size:18px;padding:0 10px}
@media (max-width:820px){.pp{grid-template-columns:1fr}}
`;
