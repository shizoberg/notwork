import { createFileRoute } from "@tanstack/react-router";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss } from "@/components/DemoChrome";
import { merch } from "@/lib/demo-merch";

// Demo only: merch shop.
export const Route = createFileRoute("/demo-merch")({
  head: () => createNoIndexSeo({ title: "notwork merch · demo", description: "notwork merch tasarım demosu", path: "/demo-merch" }),
  component: DemoMerch,
});

function DemoMerch() {
  return (
    <main className="dh">
      <style>{demoCss + css}</style>
      <DemoHeader />
      <section className="mh-hero">
        <h1>merch</h1>
        <div className="dh-rule" />
        <p>Etkinliklerde gördüğün ürünler. Ürünü seç, detaylarına bak, siparişini gönder.</p>
      </section>
      <section className="mh-shop">
        {merch.map((m) => (
          <a key={m.id} href={`/demo-merch/${m.id}`} className="mh-card">
            <div className="mh-img">
              <img src={m.images[0]} alt={m.name} loading="lazy" />
              {m.images[1] && <img src={m.images[1]} alt="" loading="lazy" className="mh-alt" />}
            </div>
            <div className="mh-body">
              <h3>{m.name}</h3>
              <p>{m.short}</p>
              <span>Fiyat için sor</span>
            </div>
          </a>
        ))}
      </section>
      <DemoFooter />
    </main>
  );
}

const css = `
.mh-hero{padding:clamp(28px,5vw,64px) clamp(20px,4vw,48px) 24px;display:grid;gap:14px;border-bottom:1px solid #0002}
.mh-hero h1{font-family:var(--font-brand);font-weight:400;font-size:clamp(72px,13vw,190px);line-height:.85;margin:0}
.mh-hero p{max-width:520px;font-size:15px;margin:0}
.mh-shop{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;padding:clamp(28px,5vw,56px) clamp(20px,4vw,48px)}
.mh-card{background:#fff;border:1px solid #0002;display:flex;flex-direction:column;transition:transform .2s,box-shadow .2s;min-width:0}
.mh-card:hover{transform:translateY(-3px);box-shadow:5px 5px 0 var(--blue)}
.mh-img{position:relative;aspect-ratio:4/5;overflow:hidden}
.mh-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .3s}
.mh-alt{opacity:0}
.mh-card:hover .mh-alt{opacity:1}
.mh-body{padding:12px 14px 14px}
.mh-body h3{font-family:var(--font-brand);font-weight:400;font-size:24px;margin:0;line-height:1}
.mh-body p{font-size:13px;margin:4px 0 8px;opacity:.75}
.mh-body span{font-size:12px;font-weight:800;color:var(--blue)}
@media (max-width:820px){.mh-shop{grid-template-columns:1fr 1fr;gap:10px}.mh-body h3{font-size:19px}}
`;
