import { createFileRoute, notFound } from "@tanstack/react-router";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss } from "@/components/DemoChrome";
import { demoEvents, mapsEmbed, mapsLink } from "@/lib/demo-events";

// Demo only: a past event page in the new design.
export const Route = createFileRoute("/demo-etkinlik/$id")({
  loader: ({ params }) => {
    const event = demoEvents.find((e) => e.id === params.id);
    if (!event) throw notFound();
    return event;
  },
  head: ({ params }) => createNoIndexSeo({ title: `notwork · ${params.id} · demo`, description: "Geçmiş etkinlik · tasarım demosu", path: `/demo-etkinlik/${params.id}` }),
  component: DemoPastEvent,
});

function DemoPastEvent() {
  const e = Route.useLoaderData();
  const i = demoEvents.findIndex((x) => x.id === e.id);
  const next = demoEvents[(i + 1) % demoEvents.length];
  return (
    <main className="dh">
      <style>{demoCss + css}</style>
      <DemoHeader />
      <section className="pe-hero">
        {e.video ? (
          <video className="pe-media" src={e.video} poster={e.videoPoster || e.cover} autoPlay muted loop playsInline preload="metadata" />
        ) : (
          <div className="pe-media" style={{ backgroundImage: `url(${e.cover})` }} />
        )}
        <div className="pe-title">
          <span className="dh-tag">{e.kind} · GEÇMİŞ ETKİNLİK</span>
          <h1>{e.name}</h1>
          <p>{e.long} · {e.venue}</p>
        </div>
      </section>

      <div className="dh-ticker" aria-hidden="true">
        <div>
          {Array.from({ length: 4 }).flatMap((_, k) =>
            [e.name.toUpperCase(), e.long.toUpperCase(), e.venue.toUpperCase()].map((t) => <span key={k + t}>{t} <b>↓</b></span>),
          )}
        </div>
      </div>

      <section className="pe-story">
        <div>
          <small>O GECE</small>
          <h2>{e.long}</h2>
          <p>{e.text}</p>
          <div className="pe-actions">
            <a className="dh-btn" href="/demo-etkinlikler">Tüm etkinlikler</a>
            <a className="dh-btn" href={mapsLink(e.maps)} target="_blank" rel="noreferrer">Haritada aç</a>
          </div>
        </div>
        <iframe title={`${e.venue} konumu`} src={mapsEmbed(e.maps, 15)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </section>

      <section className="pe-gallery">
        <h2>geceden kareler</h2>
        <div className="pe-grid">
          {e.photos.map((src, k) => (
            <img key={src} src={src} alt="" loading="lazy" className={k === 0 ? "big" : ""} />
          ))}
        </div>
      </section>

      <a className="pe-next" href={`/demo-etkinlik/${next.id}`} style={{ backgroundImage: `url(${next.cover})` }}>
        <small>SIRADAKİ</small>
        <b>{next.name}</b>
        <span>{next.long} · {next.venue}</span>
      </a>
      <DemoFooter />
    </main>
  );
}

const css = `
.pe-hero{position:relative;min-height:clamp(420px,72vh,680px);display:flex;align-items:flex-end;overflow:hidden;color:#fff}
.pe-media{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background-size:cover;background-position:center}
.pe-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 35%,rgba(0,0,0,.8))}
.pe-title{position:relative;z-index:1;padding:clamp(20px,4vw,48px)}
.pe-title h1{font-family:var(--font-brand);font-weight:400;font-size:clamp(64px,11vw,170px);line-height:.85;margin:12px 0 8px}
.pe-title p{margin:0;font-size:16px;font-weight:700}
@media (prefers-reduced-motion:no-preference){.pe-title h1{animation:pe-up .7s cubic-bezier(.2,.8,.2,1) both}@keyframes pe-up{from{opacity:0;transform:translateY(24px)}}}
.pe-story{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,4vw,48px);padding:clamp(28px,5vw,56px) clamp(20px,4vw,48px);align-items:stretch}
.pe-story small{font-size:10px;font-weight:800;letter-spacing:.12em}
.pe-story h2{font-family:var(--font-brand);font-weight:400;font-size:clamp(34px,5vw,60px);line-height:1;margin:6px 0 12px}
.pe-story p{font-size:15px;line-height:1.55;max-width:480px}
.pe-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.pe-actions .dh-btn{margin:0}
.pe-story iframe{width:100%;min-height:320px;border:1px solid #0002;filter:grayscale(.35)}
.pe-gallery{padding:0 clamp(20px,4vw,48px) clamp(28px,5vw,56px)}
.pe-gallery h2{font-family:var(--font-brand);font-weight:400;font-size:clamp(30px,4vw,52px);margin:0 0 18px}
.pe-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.pe-grid img{width:100%;height:100%;aspect-ratio:4/3;object-fit:cover}
.pe-grid img.big{grid-column:span 2;grid-row:span 2;aspect-ratio:auto}
.pe-next{display:grid;position:relative;padding:clamp(28px,5vw,56px) clamp(20px,4vw,48px);color:#fff;background-size:cover;background-position:center;isolation:isolate}
.pe-next::before{content:"";position:absolute;inset:0;z-index:-1;background:rgba(18,18,18,.72)}
.pe-next small{font-size:10px;font-weight:800;letter-spacing:.12em}
.pe-next b{font-family:var(--font-brand);font-weight:400;font-size:clamp(44px,7vw,96px);line-height:.95}
.pe-next span{font-size:14px;opacity:.8}
@media (max-width:820px){.pe-story{grid-template-columns:1fr}.pe-grid{grid-template-columns:1fr 1fr}.pe-grid img.big{grid-column:span 2;grid-row:auto;aspect-ratio:4/3}}
`;
