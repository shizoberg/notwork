import { Sparkles } from "lucide-react";
import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { RevealText } from "@/components/HomeMotion";
import { findPeople, type FinderResult } from "@/lib/network-finder";
import type { Member } from "@/lib/networking-api";

const examples = [
  "Grafik tasarımcıyım, yazılımcı arıyorum",
  "Kafe açıyorum, mimar arıyorum",
  "Girişimim var, pazarlama bilen biri lazım",
];

/** Visitors describe themselves and see the notwork people who fit best. */
export function NetworkFinder({
  people,
  loading,
  card,
}: {
  people: Member[];
  loading: boolean;
  card: (member: Member, why: string) => ReactNode;
}) {
  const [text, setText] = useState("");
  const [results, setResults] = useState<FinderResult<Member>[] | null>(null);
  const answer = useRef<HTMLDivElement>(null);
  const search = (value: string) => {
    setResults(findPeople(value, people));
    window.requestAnimationFrame(() =>
      answer.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }),
    );
  };
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    search(text);
  };
  return (
    <section className="nf">
      <div className="ev-in">
        <div className="nf-ask">
          <h2>
            <RevealText text="sana kim iyi gelir?" effect="rise" />
          </h2>
          <form onSubmit={onSubmit}>
            <label htmlFor="nf-text">Kendini anlat, kimi aradığını yaz</label>
            <textarea
              id="nf-text"
              required
              minLength={8}
              maxLength={600}
              rows={4}
              value={text}
              placeholder="Ne yapıyorsun, kiminle tanışmak istersin?"
              onChange={(event) => setText(event.target.value)}
            />
            <div className="nf-examples" role="group" aria-label="Örnekler">
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setText(example);
                    search(example);
                  }}
                >
                  {example}
                </button>
              ))}
            </div>
            <button type="submit" className="nf-go" disabled={loading}>
              <Sparkles size={20} aria-hidden="true" />
              {loading ? "Kişiler yükleniyor" : "Bana uygun kişileri göster"}
            </button>
            <p>Yazdığın metin telefonunda kalır, kaydedilmez.</p>
          </form>
        </div>
        <div ref={answer} className="nf-answer" aria-live="polite">
          {results && results.length === 0 && (
            <p>Eşleşme çıkmadı. Mesleğini ya da aradığın alanı yaz, örneğin yazılım veya hukuk.</p>
          )}
          {results && results.length > 0 && (
            <>
              <h3>Sana en uygun {results.length} kişi</h3>
              <ul>
                {results.map(({ person, why }) => (
                  <li key={person.id}>{card(person, why)}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
