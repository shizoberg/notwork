import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { experienceBySlug } from "@/lib/experience-events";
import type { WordcloudResults } from "@/lib/event-wordcloud";
import "@/launch-space.css";

const event = experienceBySlug("19-aralik-ankara-2026");

export const Route = createFileRoute("/ankara-19-notwork-sonuclar")({
  head: () => ({ meta: [{ title: `${event.title} · Anket sonuçları` }, { name: "robots", content: "noindex,nofollow" }] }),
  component: SurveyResultsScreen,
});

// Public screen: every active Wordcloud question with its answers side by side. Refreshes every 5 seconds.
function SurveyResultsScreen() {
  const [data, setData] = useState<WordcloudResults>();
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    const load = () => fetch(`/api/event-products/wordcloud?event=${event.event}&action=results`, { cache: "no-store" })
      .then(r => { if (!r.ok) throw Error("Sonuçlar yüklenemedi"); return r.json(); })
      .then(d => { if (alive) { setData(d); setError(""); } })
      .catch(e => { if (alive) setError(e.message); });
    void load();
    const id = setInterval(() => { if (!document.hidden) void load(); }, 5000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  const questions = (data?.questions ?? []).filter(q => q.isActive).sort((a, b) => a.order - b.order);
  return (
    <main className="ntw-cloud-stage" style={{ overflow: "auto", height: "auto", minHeight: "100dvh" }}>
      <header>
        <img src="/brand/notwork-logo.png" alt="notwork" />
        <div><span className="ntw-cloud-dot" />CANLI · 5 saniyede güncellenir</div>
      </header>
      <h1>{event.title} · Anket sonuçları</h1>
      {error && <p role="status" style={{ textAlign: "center" }}>{error}</p>}
      {!data && !error && <p style={{ textAlign: "center" }}>Yükleniyor…</p>}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 20, marginTop: 24 }}>
        {questions.map((question, index) => {
          const words = [...(data?.results[question.id] ?? [])].sort((a, b) => b.count - a.count);
          const total = words.reduce((sum, w) => sum + w.count, 0);
          const top = words[0]?.count || 1;
          return (
            <article key={question.id} style={{ border: "1px solid #35505e", background: "#13222b", borderRadius: 20, padding: 22 }}>
              <small style={{ color: "#9bb5c2", letterSpacing: 1.4 }}>SORU {index + 1} · {total} CEVAP</small>
              <h2 style={{ margin: "8px 0 16px", fontSize: "clamp(20px,1.8vw,30px)", lineHeight: 1.2 }}>{question.title}</h2>
              {words.length === 0 ? <p style={{ color: "#9ab9c6" }}>Cevaplar geldikçe burada görünecek.</p> : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px", alignItems: "baseline" }}>
                  {words.map(word => (
                    <span key={word.text} style={{ fontSize: 16 + Math.round((word.count / top) * 22), color: word.count === top ? "#f0faff" : "#bcd6e0", fontWeight: word.count === top ? 700 : 400 }}>
                      {word.text}{word.count > 1 && <small style={{ fontSize: 12, color: "#8facba" }}> ×{word.count}</small>}
                    </span>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </section>
    </main>
  );
}
