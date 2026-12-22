import { useLayoutEffect, useRef, useState } from "react";

type Need = "Tasarım" | "Yazılım" | "Kurucu ortak" | "Pazarlama";
const needs: Need[] = ["Tasarım", "Yazılım", "Kurucu ortak", "Pazarlama"];

// Example people and scores to show how Match feels; not real registrations.
const people: {
  id: string;
  name: string;
  job: string;
  offers: string;
  image: string;
  score: Record<Need, number>;
}[] = [
  {
    id: "deniz",
    name: "Deniz",
    job: "Ürün tasarımcısı",
    offers: "Arayüz ve prototip",
    image: "/brand/route-demo-deniz.jpg",
    score: { Tasarım: 94, Yazılım: 61, "Kurucu ortak": 72, Pazarlama: 58 },
  },
  {
    id: "mert",
    name: "Mert",
    job: "Yazılım geliştirici",
    offers: "Web ve yapay zeka",
    image: "/brand/route-demo-mert.jpg",
    score: { Tasarım: 63, Yazılım: 95, "Kurucu ortak": 81, Pazarlama: 49 },
  },
  {
    id: "ece",
    name: "Ece",
    job: "Eğitim girişimi kurucusu",
    offers: "Ekip kurma, satış",
    image: "/brand/route-demo-ece.jpg",
    score: { Tasarım: 70, Yazılım: 66, "Kurucu ortak": 93, Pazarlama: 77 },
  },
  {
    id: "selin",
    name: "Selin",
    job: "Marka yöneticisi",
    offers: "Marka ve içerik",
    image: "/nodes-app/assets/selin.jpg",
    score: { Tasarım: 82, Yazılım: 44, "Kurucu ortak": 64, Pazarlama: 96 },
  },
  {
    id: "bora",
    name: "Bora",
    job: "Veri analisti",
    offers: "Veri ve büyüme",
    image: "/nodes-app/assets/bora.jpg",
    score: { Tasarım: 47, Yazılım: 84, "Kurucu ortak": 69, Pazarlama: 85 },
  },
];

export function EventMatchFeel() {
  const [need, setNeed] = useState<Need>("Kurucu ortak");
  const ranked = [...people].sort((a, b) => b.score[need] - a.score[need]);
  const group = ranked.slice(0, 2);
  // Rows glide from their old place to the new one when the order changes.
  const rows = useRef(new Map<string, HTMLLIElement>());
  const before = useRef(new Map<string, number>());
  const choose = (next: Need) => {
    rows.current.forEach((row, id) => before.current.set(id, row.offsetTop));
    setNeed(next);
  };
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    rows.current.forEach((row, id) => {
      const from = before.current.get(id);
      const move = from === undefined ? 0 : from - row.offsetTop;
      if (move)
        row.animate([{ transform: `translateY(${move}px)` }, { transform: "none" }], {
          duration: 520,
          easing: "cubic-bezier(.16, 1, .3, 1)",
        });
    });
    before.current.clear();
  }, [need]);
  return (
    <section className="ep-match">
      <div className="ep-match-in">
        <div className="ep-match-ask">
          <h2>Kiminle tanışacaksın?</h2>
          <p>Etkinlikte ne aradığını yazıyorsun, Match sana en yakın kişileri buluyor. Dene:</p>
          <div className="ep-match-needs" role="group" aria-label="Ne arıyorsun?">
            {needs.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={need === item}
                onClick={() => choose(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="ep-match-group" aria-live="polite">
            <span className="ep-match-faces" aria-hidden="true">
              <span>Sen</span>
              {group.map((person) => (
                <img key={person.id} src={person.image} alt="" loading="lazy" />
              ))}
            </span>
            <p>
              <strong>
                Grubun: sen, {group[0].name} ve {group[1].name}
              </strong>
              {group[0].name}: {group[0].offers.toLocaleLowerCase("tr")}. {group[1].name}:{" "}
              {group[1].offers.toLocaleLowerCase("tr")}.
            </p>
          </div>
        </div>
        <ol className="ep-match-list" aria-label="Örnek kişiler, uyuma göre">
          {ranked.map((person, index) => (
            <li
              key={person.id}
              data-top={index < 2}
              ref={(row) => {
                if (row) rows.current.set(person.id, row);
                else rows.current.delete(person.id);
              }}
            >
              <img src={person.image} alt="" loading="lazy" width={56} height={56} />
              <span>
                <strong>{person.name}</strong>
                {person.job}
              </span>
              <b>%{person.score[need]}</b>
            </li>
          ))}
          <li className="ep-match-note">Kişiler ve oranlar örnektir.</li>
        </ol>
      </div>
    </section>
  );
}
