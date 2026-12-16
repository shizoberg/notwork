import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Maximize } from "lucide-react";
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
  const [selected, select] = useState("");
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
      <section key={q}>
        {!rows.length ? <p>Henüz onaylanan cevap yok.</p> : (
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
        )}
      </section>
    </div>,
    document.body,
  );
}
