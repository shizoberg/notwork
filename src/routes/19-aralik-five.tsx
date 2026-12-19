import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { decemberExperiences } from "@/lib/experience-events";
import "@/five-stage.css";

const event = decemberExperiences.find((item) => item.event === "19-aralik-2026")!;
const fieldLabels = ["Kafenin konsepti ve görünümü", "İmza ürünü"];
const criteriaLabels = ["Yaratıcılık", "Mekân konsepti", "İmza ürünü"];
type Creation = {
  number: number; team: string; name: string; fields: string[]; pitch: string;
  pictures: Partial<Record<"logo" | "space" | "product", string>>; members: number;
  votes: number | null; average: number | null; criteria: number[] | null;
};
type GalleryTeam = { number: number; point: string; team: string; name: string; pictures: Partial<Record<"logo" | "space" | "product", string>>; submitted: boolean };
type Stage = {
  gallery?: GalleryTeam[];
  revealed?: boolean;
  mode: string; guided: number; poll: "" | "open" | "closed"; theme: string; challenge: string;
  people: number; auto: { threshold: number } | null; teams: number; submitted: number; totalVotes: number; creations: Creation[];
};

export const Route = createFileRoute("/19-aralik-five")({
  head: () => ({ meta: [{ title: "notwork fast · Five sonuçları" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: FiveStage,
});

const resultsKey = () => (typeof location === "undefined" ? "" : new URLSearchParams(location.search).get("sonuc") || "");
const img = (id?: string) =>
  id ? `/api/event-products/five-stage?event=${event.event}&picture=${id}${resultsKey() ? "&sonuc=" + encodeURIComponent(resultsKey()) : ""}` : "";

// Venue screen for Five: progress while teams build, projects rotating during voting, ranking at the end.
function FiveStage() {
  const [data, setData] = useState<Stage>();
  const [error, setError] = useState("");
  const [slide, setSlide] = useState(0);
  // Presenter: one team at a time, full-size photos, arrow keys to move.
  const [show, setShow] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    let pending = false;
    const load = async () => {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const key = new URLSearchParams(location.search).get("sonuc");
        const r = await fetch(`/api/event-products/five-stage?event=${event.event}${key ? "&sonuc=" + encodeURIComponent(key) : ""}`, { cache: "no-store" });
        if (!r.ok) throw Error("Five verisi alınamadı");
        const d = (await r.json()) as Stage;
        if (alive) { setData(d); setError(""); }
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : "Bağlantı sorunu");
      } finally { pending = false; }
    };
    void load();
    const id = setInterval(load, 4000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  const creations = data?.creations ?? [];
  useEffect(() => {
    if (creations.length < 2) return;
    const id = setInterval(() => setSlide((n) => (n + 1) % creations.length), 8000);
    return () => clearInterval(id);
  }, [creations.length]);
  const ranked = useMemo(
    () => [...creations].sort((a, b) => (b.average ?? -1) - (a.average ?? -1) || (b.votes ?? 0) - (a.votes ?? 0)),
    [creations],
  );
  const state = data?.poll === "closed" || (data?.revealed && creations.length) ? "closed" : data?.poll === "open" ? "open" : data?.guided === 3 ? "build" : "wait";
  const pill = { wait: "Five başlamak üzere", build: "Takımlar üretiyor", open: "Oylama açık", closed: data?.poll === "closed" ? "Sonuçlar" : "Canlı sonuçlar · oylama sürüyor" }[state];
  const tied = (c: Creation) => c.average != null && ranked.filter((x) => x.average === c.average).length > 1;
  const current = creations[slide % Math.max(1, creations.length)];
  const shown = show == null || !creations.length ? null : creations[((show % creations.length) + creations.length) % creations.length];
  useEffect(() => {
    if (show == null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") setShow((n) => (n ?? 0) + 1);
      else if (e.key === "ArrowLeft") setShow((n) => (n ?? 0) - 1);
      else if (e.key === "Escape") setShow(null);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [show]);
  const progress = data?.teams ? Math.round((data.submitted / data.teams) * 100) : 0;
  return (
    <main className="fs">
      <header className="fs-top">
        <img src="/brand/notwork-logo.png" alt="notwork" />
        <span className="fs-live"><i />Canlı · five.</span>
        <span className="fs-pill" data-state={state}>{pill}</span>
        {creations.length > 0 && (
          <button type="button" onClick={() => setShow(0)} style={{ marginLeft: 12, padding: "10px 18px", borderRadius: 999, border: 0, background: "#c9b8ff", color: "#151223", fontWeight: 700, cursor: "pointer" }}>
            ▶ Takımları tek tek göster
          </button>
        )}
      </header>
      {shown && (
        <div role="dialog" aria-label="Takım sunumu" style={{ position: "fixed", inset: 0, zIndex: 50, background: "#0b0d14", color: "#fff", display: "grid", gridTemplateRows: "auto 1fr auto", padding: "2.5vh 3vw", gap: "2vh" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
            <span style={{ color: "#a9b3c4", fontSize: "clamp(16px,1.4vw,24px)" }}>Takım {shown.number}{shown.team ? " · " + shown.team : ""}</span>
            <h2 style={{ margin: 0, fontSize: "clamp(32px,4vw,72px)" }}>{shown.name}</h2>
            <span style={{ marginLeft: "auto", color: "#a9b3c4", fontSize: 18 }}>{(((show! % creations.length) + creations.length) % creations.length) + 1} / {creations.length}</span>
            <button type="button" onClick={() => setShow(null)} style={{ background: "none", border: "1px solid #444", color: "#fff", borderRadius: 999, padding: "6px 14px", cursor: "pointer" }}>Kapat ✕</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1.5vw", minHeight: 0 }}>
            {(["logo", "space", "product"] as const).map((slot) => (
              <figure key={slot} style={{ margin: 0, display: "grid", gridTemplateRows: "1fr auto", minHeight: 0, background: "#151924", borderRadius: 18, padding: 12 }}>
                {shown.pictures[slot] ? (
                  <img src={img(shown.pictures[slot])} alt={slot} style={{ width: "100%", height: "100%", objectFit: "contain", minHeight: 0 }} />
                ) : (
                  <div style={{ display: "grid", placeItems: "center", color: "#6f7a8f" }}>Görsel yok</div>
                )}
                <figcaption style={{ textAlign: "center", color: "#a9b3c4", paddingTop: 8, fontSize: 18 }}>{{ logo: "Logo", space: "Mekân", product: "İmza ürün" }[slot]}</figcaption>
              </figure>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button type="button" onClick={() => setShow((n) => (n ?? 0) - 1)} style={{ padding: "12px 22px", borderRadius: 999, border: 0, fontSize: 18, cursor: "pointer" }}>← Önceki</button>
            <p style={{ flex: 1, margin: 0, textAlign: "center", fontSize: "clamp(16px,1.5vw,26px)", color: "#dfe4ee" }}>
              {shown.pitch ? "“" + shown.pitch + "”" : shown.fields.filter(Boolean).join(" · ")}
            </p>
            <button type="button" onClick={() => setShow((n) => (n ?? 0) + 1)} style={{ padding: "12px 22px", borderRadius: 999, border: 0, fontSize: 18, cursor: "pointer", background: "#c9b8ff" }}>Sonraki →</button>
          </div>
        </div>
      )}
      <section className="fs-head">
        <h1>{state === "closed" ? "Gecenin kafeleri" : data?.theme || "Five · Kendi kafeni tasarla"}</h1>
        {data?.challenge && state !== "closed" && <p>{data.challenge}</p>}
      </section>
      {error && <p role="status">{error}</p>}
      {data && state === "wait" && (
        <div className="fs-empty">
          <div>
            <b>{data.people}{data.auto ? ` / ${data.auto.threshold}` : ""}</b>
            {data.auto ? "kişi katıldı · takımlar otomatik kurulacak" : "kişi Five’a katıldı"}
          </div>
        </div>
      )}
      {data && state !== "wait" && state !== "closed" && (
        <div className="fs-stats">
          <div className="fs-stat"><b>{data.people}</b><span>Katılımcı</span></div>
          <div className="fs-stat"><b>{data.teams}</b><span>Takım</span></div>
          <div className="fs-stat">
            <b>{data.submitted} / {data.teams}</b><span>Kafe gönderildi</span>
            <div className="fs-bar"><div style={{ width: progress + "%" }} /></div>
          </div>
          <div className="fs-stat"><b>{data.totalVotes}</b><span>{state === "open" ? "Oy verildi" : "Oylama gönderimlerden sonra"}</span></div>
        </div>
      )}
      {data && state !== "wait" && state !== "closed" && (
        creations.length === 0 ? (
          <div className="fs-empty"><div><b>☕</b>İlk kafe gönderildiğinde burada görünecek.</div></div>
        ) : (
          <section className="fs-main">
            {current && (
              <article className="fs-card" key={current.number + "-" + slide}>
                <div className="fs-media">
                  {(["space", "logo", "product"] as const).map((slot, i) =>
                    current.pictures[slot] ? (
                      <img key={slot} className={i === 0 ? "fs-big" : ""} src={img(current.pictures[slot])} alt={slot} />
                    ) : (
                      <div key={slot} className={i === 0 ? "fs-big" : ""}>{{ space: "Mekân", logo: "Logo", product: "İmza ürün" }[slot]}</div>
                    ),
                  )}
                </div>
                <div className="fs-body">
                  <small>Takım {current.number} · {current.team}</small>
                  <h2>{current.name}</h2>
                  {current.pitch && <blockquote>“{current.pitch}”</blockquote>}
                  {current.fields.map((v, i) => (
                    <p className="fs-field" key={i}><b>{fieldLabels[i] || ""}</b>{v}</p>
                  ))}
                </div>
                {creations.length > 1 && (
                  <div className="fs-dots">{creations.map((c, i) => <i key={c.number} data-on={i === slide % creations.length} />)}</div>
                )}
              </article>
            )}
            <aside className="fs-list">
              {creations.map((c, i) => (
                <div className="fs-row" key={c.number} data-on={i === slide % creations.length} onClick={() => setShow(i)} style={{ cursor: "pointer" }}>
                  <span className="fs-rank">{c.number}</span>
                  {c.pictures.logo ? <img src={img(c.pictures.logo)} alt="" /> : <span className="fs-ph" />}
                  <div><strong>{c.name}</strong><span>{c.team} · {c.members} kişi</span></div>
                  <span />
                </div>
              ))}
            </aside>
          </section>
        )
      )}
      {data && state === "closed" && (
        <>
          <section className="fs-podium">
            {[1, 0, 2].map((index) => {
              const c = ranked[index];
              if (!c) return <span key={index} />;
              return (
                <article className="fs-place" data-place={index + 1} key={c.number}>
                  {c.pictures.logo || c.pictures.space ? <img src={img(c.pictures.logo || c.pictures.space)} alt="" /> : <span className="fs-ph" />}
                  <div>
                    <em>{["🥇", "🥈", "🥉"][index]}</em>
                    <h3>{c.name}</h3>
                    <span className="fs-score">{c.average != null ? c.average.toFixed(1) : "–"} <small>/ 15 · {c.votes ?? 0} oy</small></span>
                    {tied(c) && <span className="fs-tie">Berabere</span>}
                    {c.criteria && (
                      <div className="fs-crit">
                        {c.criteria.map((v, i) => (
                          <label key={i}>{criteriaLabels[i]}<span>{v.toFixed(1)}</span>
                            <div className="fs-bar"><div style={{ width: (v / 5) * 100 + "%" }} /></div>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
          <section className="fs-list">
            {ranked.map((c, i) => (
              <div className="fs-row" key={c.number}>
                <span className="fs-rank">{i + 1}</span>
                {c.pictures.logo ? <img src={img(c.pictures.logo)} alt="" /> : <span className="fs-ph" />}
                <div><strong>{c.name}</strong><span>Takım {c.number} · {c.team}</span></div>
                <span className="fs-score">{c.average != null ? c.average.toFixed(1) : "–"} <small>/ 15 · {c.votes ?? 0} oy</small></span>
              </div>
            ))}
          </section>
        </>
      )}
      {data?.gallery && (
        <section style={{ marginTop: 24 }}>
          <h2 style={{ margin: "0 0 4px", fontSize: "clamp(22px,2vw,32px)" }}>Bütün takımların görselleri</h2>
          <p style={{ margin: "0 0 14px", color: "#a9b3c4", fontSize: 14 }}>
            Yalnızca bu organizatör bağlantısında görünür · gönderilmemiş taslaklar dahil ·{" "}
            {data.gallery.reduce((n, g) => n + Object.keys(g.pictures).length, 0)} görsel
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 14 }}>
            {data.gallery.map((g) => (
              <article key={g.number} className="fs-card" style={{ gridTemplateRows: "auto auto" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 4, background: "#0f121c" }}>
                  {(["logo", "space", "product"] as const).map((slot) =>
                    g.pictures[slot] ? (
                      <a key={slot} href={img(g.pictures[slot])} target="_blank" rel="noreferrer">
                        <img src={img(g.pictures[slot])} alt={slot} loading="lazy" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", display: "block" }} />
                      </a>
                    ) : (
                      <div key={slot} style={{ aspectRatio: "1", display: "grid", placeItems: "center", color: "#6f7a8f", fontSize: 12 }}>
                        {{ logo: "Logo yok", space: "Mekân yok", product: "Ürün yok" }[slot]}
                      </div>
                    ),
                  )}
                </div>
                <div className="fs-body" style={{ padding: "12px 14px" }}>
                  <small>Takım {g.number} · {g.point}</small>
                  <strong style={{ fontSize: 18 }}>{g.name || g.team || "Henüz isim yok"}</strong>
                  <span style={{ fontSize: 12, color: g.submitted ? "#7ef0b4" : "#ffd66b" }}>{g.submitted ? "Gönderildi" : "Taslak"}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
