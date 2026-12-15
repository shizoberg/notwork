import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Cloud, ChartBar, LayoutGrid, Maximize } from "lucide-react";
import { layout } from "./WordcloudStage";
import "./answers.css";

const colors = ["#9be5ff", "#d4baff", "#ffcb82", "#94edd1", "#ffabc5"];
export function AnswerStage({
  data,
  close,
}: {
  data: {
    questions: string[];
    answers: { text: string; question: string; visible: boolean }[];
    demo?: boolean;
  };
  close: () => void;
}) {
  const [selected, select] = useState(""),
    [view, change] = useState(0);
  const answers = data.answers.filter((a) => a.visible);
  const questions = [...new Set([...data.questions, ...answers.map((a) => a.question)])];
  const q = questions.includes(selected) ? selected : questions[0];
  const rows = answers.filter((a) => a.question === q);
  const counts = new Map<string, number>();
  rows.forEach((a) => {
    const t = a.text.trim().replace(/\s+/g, " ").toLocaleLowerCase("tr");
    counts.set(t, (counts.get(t) || 0) + 1);
  });
  const sorted = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr"));
  const placed = useMemo(
    () => layout(sorted.map(([text, count]) => ({ text, count, variants: [] }))),
    [data.answers, q],
  );
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", key);
    };
  }, [close]);
  return createPortal(
    <div className="answer-stage" role="dialog" aria-modal="true" aria-label="Cevap havuzu">
      <header>
        <button onClick={close}>
          <ArrowLeft size={18} /> Geri
        </button>
        <strong>cevap havuzu</strong>
        <small>{data.demo ? "DEMO" : "● CANLI"}</small>
        {document.fullscreenEnabled && (
          <button
            aria-label="Tam ekran"
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen()
            }
          >
            <Maximize size={17} />
          </button>
        )}
      </header>
      <nav>
        {questions.map((question, i) => (
          <button
            key={question}
            aria-pressed={q === question}
            title={question}
            onClick={() => select(question)}
          >
            Soru {i + 1}
          </button>
        ))}
      </nav>
      <h1>{q}</h1>
      <p>
        {rows.length} cevap · {counts.size} farklı yanıt
      </p>
      <nav>
        {["Bulut", "Grafik", "Kartlar"].map((v, i) => {
          const Icon = [Cloud, ChartBar, LayoutGrid][i];
          return (
            <button key={v} aria-pressed={view === i} onClick={() => change(i)}>
              <Icon size={17} />
              {v}
            </button>
          );
        })}
      </nav>
      <section key={q + view}>
        {!rows.length ? (
          <p>İlk cevap onaylandığında burada görünecek.</p>
        ) : view === 0 ? (
          <>
            <svg viewBox="0 0 1200 620" aria-label="Cevap sıklığı">
              {placed.map((w, i) => (
                <text
                  key={w.text}
                  x={w.x}
                  y={w.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={w.size}
                  fontWeight="650"
                  textLength={Math.min(w.width - 15, w.text.length * w.size * 0.54)}
                  lengthAdjust="spacingAndGlyphs"
                  fill={colors[i % 5]}
                >
                  <title>{w.count} cevap</title>
                  {w.text}
                </text>
              ))}
            </svg>
            <div className="ans-top">
              {sorted.slice(0, 3).map(([t, n], i) => (
                <span key={t} style={{ color: colors[i] }}>
                  {t} × {n}
                </span>
              ))}
            </div>
          </>
        ) : view === 1 ? (
          sorted.map(([t, n], i) => (
            <article key={t}>
              <div>
                {t}
                <b>
                  {n} · %
                  {((100 * n) / rows.length).toLocaleString("tr", { maximumFractionDigits: 1 })}
                </b>
              </div>
              <div>
                <i style={{ width: (n / rows.length) * 100 + "%", background: colors[i % 5] }} />
              </div>
            </article>
          ))
        ) : (
          <div className="ans-grid">
            {rows.map((a, i) => (
              <blockquote key={i} style={{ borderColor: colors[i % 5] }}>
                {a.text}
              </blockquote>
            ))}
          </div>
        )}
      </section>
    </div>,
    document.body,
  );
}
