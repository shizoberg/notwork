import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { createNoIndexSeo } from "@/lib/seo";
import { DemoFooter, DemoHeader, demoCss } from "@/components/DemoChrome";

// Demo only: ecosystem page — concept event posters and the "sahneye çık" form.
export const Route = createFileRoute("/demo-ecosystem")({
  head: () => createNoIndexSeo({ title: "notwork ecosystem · demo", description: "notwork ecosystem tasarım demosu", path: "/demo-ecosystem" }),
  component: DemoEcosystem,
});

const concepts = [
  { name: "sahne", line: "başarısızlık hikayeleri", color: "#e8352f", img: "/community/4.jpg", text: "Sahneye çık, düştüğün yeri anlat. Salon dinler, sonra networking." },
  { name: "fast", line: "hızlı networking", color: "#2f9bf0", img: "/community/20.jpg", text: "Match ile doğru insanlarla dakikalar içinde tanış, Five'ta takımınla üret." },
  { name: "creative", line: "yaratıcı işler", color: "#f2b632", img: "/community/9.jpg", text: "Tasarım, içerik ve sanat üretenlerin buluştuğu gece." },
];

function StageForm() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy");
    setError("");
    const res = await fetch("/api/stage-application", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: f.get("name"), email: f.get("email"), phone: f.get("phone"), title: f.get("title"),
        story: f.get("story"), link: f.get("link"), consent: f.get("consent") === "on",
      }),
    }).catch(() => null);
    if (!res?.ok) { setError((await res?.text()) || "Gönderilemedi"); setState("idle"); return; }
    setState("done");
  }
  if (state === "done")
    return (
      <div className="ec-done">
        <b>🎤 Hikayen bize ulaştı</b>
        <p>Okuyup sana e-postayla döneceğiz. Teşekkürler.</p>
      </div>
    );
  return (
    <form className="ec-form" onSubmit={submit}>
      <div className="ec-row">
        <label>Ad soyad<input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
        <label>E-posta<input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
      </div>
      <div className="ec-row">
        <label>Telefon · isteğe bağlı<input name="phone" type="tel" maxLength={30} autoComplete="tel" /></label>
        <label>Ne yapıyorsun<input name="title" maxLength={100} placeholder="Kurucu, tasarımcı, öğrenci…" /></label>
      </div>
      <label>
        Başarısızlık hikayen
        <textarea name="story" required minLength={30} maxLength={2000} rows={6} placeholder="Neyi denedin, nerede düştün, ne öğrendin? Kısaca anlat; sahnede detaylandırırsın." />
      </label>
      <label>Bağlantı · isteğe bağlı<input name="link" maxLength={200} placeholder="LinkedIn, Instagram, web sitesi" /></label>
      <label className="ec-check">
        <input type="checkbox" name="consent" required />
        <span>Bilgilerimin sahne başvurusunun değerlendirilmesi için işlenmesine dair <a href="/kvkk">aydınlatma metnini</a> okudum.</span>
      </label>
      {error && <p className="ec-error" role="alert">{error}</p>}
      <button className="dh-buy" disabled={state === "busy"}>{state === "busy" ? "Gönderiliyor…" : "Sahneye çıkmak istiyorum"}</button>
    </form>
  );
}

function DemoEcosystem() {
  return (
    <main className="dh">
      <style>{demoCss + css}</style>
      <DemoHeader />
      <section className="de-hero ec-hero">
        <h1>ecosystem</h1>
        <div className="dh-rule" />
        <p>Fikirlerini hayata geçirmek için ortak bul, inandığın fikirlere yardımcı ol. Farklı formatlarda buluşuyoruz.</p>
      </section>

      <section className="ec-wa">
        <p><b>Topluluğa katıl.</b> Duyurular, yeni etkinlikler ve sohbet WhatsApp gruplarında.</p>
        <div className="dh-wa">
          <a href="https://chat.whatsapp.com/G096ufx4BgxLbqPfTnF0EE" target="_blank" rel="noreferrer">WhatsApp İzmir</a>
          <a href="https://chat.whatsapp.com/CT7X148PDrXLOvcU6BDgVD" target="_blank" rel="noreferrer">WhatsApp Ankara</a>
        </div>
      </section>

      <section className="ec-concepts">
        <h2>konsept etkinlikler</h2>
        <div className="ec-posters">
          {concepts.map((c) => (
            <article key={c.name} className="ec-poster" style={{ ["--c" as string]: c.color }}>
              <div className="ec-poster-art" style={{ backgroundImage: `url(${c.img})` }}>
                <span className="ec-brand">notwork</span>
                <b>{c.name}</b>
                <small>{c.line}</small>
              </div>
              <p>{c.text}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="dh-ticker" aria-hidden="true">
        <div>
          {Array.from({ length: 3 }).flatMap((_, k) =>
            ["SAHNEYE ÇIK", "HİKAYENİ ANLAT", "BAŞARISIZLIK HİKAYELERİ"].map((t) => <span key={k + t}>{t} <b>↓</b></span>),
          )}
        </div>
      </div>

      <section className="ec-stage" id="sahne">
        <div className="ec-stage-copy">
          <small>SAHNE // BAŞVURU</small>
          <h2>başarısızlık hikayeni anlat, sahneye çık</h2>
          <p>notwork sahnede konuşmacılar kendi düştükleri yeri anlatıyor. Senin de anlatacak bir hikayen varsa formu doldur; okuyup sana dönelim.</p>
        </div>
        <StageForm />
      </section>
      <DemoFooter />
    </main>
  );
}

const css = `
.de-hero{padding:clamp(28px,5vw,64px) clamp(20px,4vw,48px) 24px;display:grid;gap:14px;border-bottom:1px solid #0002}
.de-hero h1{font-family:var(--font-brand);font-size:clamp(72px,13vw,190px);line-height:.85;margin:0}
.de-hero p{max-width:560px;font-size:15px;margin:0}
.ec-wa{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:16px;align-items:center;padding:18px clamp(20px,4vw,48px);background:#e9fbe9;border-bottom:1px solid #0002}
.ec-wa p{margin:0;font-size:14px}
@media (max-width:820px){.ec-wa{grid-template-columns:1fr}}
.ec-concepts{padding:clamp(28px,5vw,56px) clamp(20px,4vw,48px)}
.ec-concepts h2,.ec-stage h2{font-family:var(--font-brand);font-size:clamp(30px,4vw,52px);line-height:1;margin:0 0 20px}
.ec-posters{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.ec-poster{background:#fff;border:1px solid #0002;display:flex;flex-direction:column;min-width:0}
.ec-poster-art{aspect-ratio:3/4;background-size:cover;background-position:center;position:relative;display:flex;flex-direction:column;justify-content:flex-end;padding:16px;color:#fff;overflow:hidden}
.ec-poster-art::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,var(--c) 92%);mix-blend-mode:multiply}
.ec-poster-art::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(0,0,0,.55))}
.ec-poster-art>*{position:relative;z-index:1}
.ec-brand{position:absolute!important;top:14px;left:16px;font-family:var(--font-brand);font-size:18px}
.ec-poster-art b{font-family:var(--font-brand);font-size:clamp(46px,5vw,64px);line-height:.85;font-weight:400}
.ec-poster-art small{font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;margin-top:6px}
.ec-poster p{font-size:13px;margin:0;padding:14px 16px}
.ec-stage{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:clamp(20px,4vw,56px);padding:clamp(28px,5vw,64px) clamp(20px,4vw,48px);background:#fff;border-top:1px solid #0002}
.ec-stage-copy small{font-size:10px;font-weight:800;letter-spacing:.12em}
.ec-stage-copy p{font-size:14px;max-width:420px}
.ec-form{display:grid;gap:12px;min-width:0}
.ec-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.ec-form label{display:grid;gap:6px;font-size:12px;font-weight:700;min-width:0}
.ec-form input,.ec-form textarea{font:inherit;font-weight:400;font-size:14px;border:1.5px solid #0003;background:var(--paper);padding:11px 12px;width:100%;box-sizing:border-box}
.ec-form input:focus,.ec-form textarea:focus{outline:none;border-color:var(--ink);background:#fff}
.ec-check{grid-template-columns:auto 1fr!important;align-items:start;font-weight:400!important}
.ec-check a{text-decoration:underline}
.ec-form .dh-buy{margin:4px 0 0;border:0;cursor:pointer}
.ec-error{color:#b3261e;font-size:13px;margin:0}
.ec-done{border:1.5px solid var(--ink);padding:24px;box-shadow:6px 6px 0 var(--blue);align-self:start}
.ec-done b{font-family:var(--font-brand);font-size:28px}
@media (max-width:820px){.ec-stage,.ec-row{grid-template-columns:1fr}.ec-posters{grid-auto-flow:column;grid-auto-columns:78%;grid-template-columns:none;overflow-x:auto;scroll-snap-type:x mandatory}.ec-poster{scroll-snap-align:start}}
`;
