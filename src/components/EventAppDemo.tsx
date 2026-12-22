import { Check, Cloud, Sparkles, UserRound, UsersRound } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";

// A small working copy of the event-night app. Everything stays in this component's state:
// nothing is sent or stored, and the people and answers are examples.
const roles = ["Tasarımcı", "Yazılımcı", "Kurucu", "Pazarlamacı"] as const;
type Person = {
  id: string;
  name: string;
  job: string;
  offers: string;
  image?: string;
  score: Record<Need, number>;
};
type Need = "Tasarım" | "Yazılım" | "Kurucu ortak" | "Pazarlama";
const needs: Need[] = ["Tasarım", "Yazılım", "Kurucu ortak", "Pazarlama"];

const people: Person[] = [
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
    score: { Tasarım: 82, Yazılım: 44, "Kurucu ortak": 64, Pazarlama: 96 },
  },
  {
    id: "bora",
    name: "Bora",
    job: "Veri analisti",
    offers: "Veri ve büyüme",
    score: { Tasarım: 47, Yazılım: 84, "Kurucu ortak": 69, Pazarlama: 85 },
  },
];

const questions: Record<Need, string[]> = {
  Tasarım: [
    "Son dönemde hangi tasarım seni durup baktırdı?",
    "Bir fikri ilk kez nasıl görünür hale getiriyorsun?",
  ],
  Yazılım: [
    "Yarım bıraktığın hangi projeye geri dönmek isterdin?",
    "Son dönemde yaptığın en öğretici hata neydi?",
  ],
  "Kurucu ortak": [
    "Bir projede hangi işi hep sen üstleniyorsun?",
    "Birlikte çalıştığın en iyi ekip neyi farklı yapıyordu?",
  ],
  Pazarlama: ["İlk müşterini nasıl bulmuştun?", "Müşterinden duyduğun en şaşırtıcı cümle neydi?"],
};
const startWords: [string, number][] = [
  ["cesaret", 5],
  ["ortaklık", 2],
  ["fikir", 4],
  ["merak", 2],
  ["yeni iş", 4],
  ["ekip", 3],
  ["ilham", 2],
];
const criteria = ["Yaratıcılık", "Mekan konsepti", "İmza ürünü"] as const;

const tabs = [
  { id: "profil", label: "Profil", icon: UserRound },
  { id: "match", label: "Match", icon: UsersRound },
  { id: "cloud", label: "Wordcloud", icon: Cloud },
  { id: "five", label: "Five", icon: Sparkles },
] as const;
type StepId = (typeof tabs)[number]["id"];

function Face({ person }: { person: Person }) {
  return person.image ? (
    <img src={person.image} alt="" loading="lazy" width={52} height={52} />
  ) : (
    <i className="ad-initial" aria-hidden="true">
      {person.name[0]}
    </i>
  );
}

function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="ad-choices" role="group" aria-label={label}>
      <small>{label}</small>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function EventAppDemo() {
  const [step, setStep] = useState<StepId>("profil");
  const [role, setRole] = useState<(typeof roles)[number]>("Tasarımcı");
  const [need, setNeed] = useState<Need>("Kurucu ortak");
  const [round, setRound] = useState(0);
  const [searching, setSearching] = useState(false);
  const [words, setWords] = useState(startWords);
  const [draft, setDraft] = useState("");
  const [mine, setMine] = useState("");
  const [scores, setScores] = useState<Record<string, number>>({});
  const [sent, setSent] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // On a phone the fixed ticket and WhatsApp buttons step aside while the demo fills the screen.
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const observer = new IntersectionObserver(
      ([entry]) => root.toggleAttribute("data-app-demo", entry.isIntersecting),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    if (section.current) observer.observe(section.current);
    return () => {
      observer.disconnect();
      root.removeAttribute("data-app-demo");
    };
  }, []);

  // One choice drives both the list on the page and the group in the phone.
  const ranked = [...people].sort((a, b) => b.score[need] - a.score[need]);
  const turn = round % 2;
  const members = ranked.slice(turn * 2, turn * 2 + 2);
  const groupIds = members.map((person) => person.id);
  // Rows glide from their old place to the new one when the order changes.
  const rows = useRef(new Map<string, HTMLLIElement>());
  const before = useRef(new Map<string, number>());
  const chooseNeed = (next: Need) => {
    rows.current.forEach((row, id) => before.current.set(id, row.offsetTop));
    setNeed(next);
    setRound(0);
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
  const complete = criteria.every((item) => scores[item]);

  const search = (nextRound: number) => {
    setStep("match");
    setRound(nextRound);
    setSearching(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSearching(false), 1100);
  };
  const share = (event: FormEvent) => {
    event.preventDefault();
    const word = draft.trim().toLocaleLowerCase("tr");
    if (!word) return;
    setWords((list) =>
      list.some(([item]) => item === word)
        ? list.map(
            ([item, n]) => [item, item === word ? Math.min(n + 1, 6) : n] as [string, number],
          )
        : [...list.slice(-9), [word, 5]],
    );
    setMine(word);
    setDraft("");
  };

  return (
    <section ref={section} className="ep-app" id="uygulama">
      <div className="ad-ask">
        <h2>Kiminle tanışacaksın?</h2>
        <p>
          Biletinle gelen uygulamayı burada dene. Kimi aradığını seç, grubunu gör.{" "}
          <span className="ad-more">İndirmiyorsun, etkinlik gecesi tarayıcıda açılıyor.</span>
        </p>
        <div className="ad-needs" role="group" aria-label="Kimi arıyorsun?">
          {needs.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={need === item}
              onClick={() => {
                chooseNeed(item);
                search(0);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="ad-people">
        <ol aria-label="Örnek kişiler, uyuma göre">
          {ranked.map((person) => (
            <li
              key={person.id}
              data-top={groupIds.includes(person.id)}
              ref={(row) => {
                if (row) rows.current.set(person.id, row);
                else rows.current.delete(person.id);
              }}
            >
              <Face person={person} />
              <span>
                <strong>{person.name}</strong>
                {person.job}
              </span>
              <b>%{person.score[need]}</b>
            </li>
          ))}
        </ol>
        <small>Kişiler ve oranlar örnektir, yazdıkların kaydedilmez.</small>
      </div>

      <div className="app-phone" role="group" aria-label="Denenebilir uygulama örneği">
        <div className="app-screen">
          <img className="app-logo" src="/brand/notwork-logo.png" alt="notwork" loading="lazy" />
          <div className="ad-view" key={step}>
            {step === "profil" && (
              <>
                <b className="app-title">Seni tanıyalım</b>
                <Choices label="Ne yapıyorsun?" options={roles} value={role} onChange={setRole} />
                <Choices
                  label="Kimi arıyorsun?"
                  options={needs}
                  value={need}
                  onChange={chooseNeed}
                />
                <button type="button" className="app-button" onClick={() => search(0)}>
                  Grubumu bul
                </button>
              </>
            )}
            {step === "match" &&
              (searching ? (
                <div className="ad-search" role="status">
                  <span aria-hidden="true">
                    {people.map((person) => (
                      <Face key={person.name} person={person} />
                    ))}
                  </span>
                  Sana yakın kişiler aranıyor
                </div>
              ) : (
                <>
                  <b className="app-title" role="status">
                    Grubun hazır
                  </b>
                  <span className="app-person">
                    <i aria-hidden="true">Sen</i>
                    <span>
                      Sen
                      <small>
                        {role} · {need} arıyor
                      </small>
                    </span>
                  </span>
                  {members.map((person) => (
                    <span key={person.id} className="app-person">
                      <Face person={person} />
                      <span>
                        {person.name}
                        <small>{person.job}</small>
                      </span>
                    </span>
                  ))}
                  <span className="app-note">{questions[need][turn]}</span>
                  <button type="button" className="app-button" onClick={() => search(round + 1)}>
                    Yeni gruba geç
                  </button>
                </>
              ))}
            {step === "cloud" && (
              <>
                <b className="app-title">Bugün burada ne arıyorsun?</b>
                <span className="app-cloud" aria-live="polite">
                  {words.map(([word, weight]) => (
                    <i key={word} data-mine={word === mine} style={{ fontSize: 12 + weight * 3.4 }}>
                      {word}
                    </i>
                  ))}
                </span>
                <form onSubmit={share}>
                  <input
                    className="app-field"
                    aria-label="Kelimen"
                    placeholder="Tek kelime yaz"
                    maxLength={16}
                    autoComplete="off"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                  />
                  <button type="submit" className="app-button" disabled={!draft.trim()}>
                    Paylaş
                  </button>
                </form>
              </>
            )}
            {step === "five" && (
              <>
                <b className="app-title">Bu kafeye kaç verirsin?</b>
                <span className="app-quote">
                  Kıyı Kahve<small>Gün batımı her akşam bizde.</small>
                </span>
                {criteria.map((label) => (
                  <div key={label} className="app-score" role="group" aria-label={label}>
                    {label}
                    <span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          aria-pressed={scores[label] === n}
                          onClick={() => {
                            setScores((all) => ({ ...all, [label]: n }));
                            setSent(false);
                          }}
                        >
                          {n}
                        </button>
                      ))}
                    </span>
                  </div>
                ))}
                <button
                  type="button"
                  className="app-button"
                  disabled={!complete}
                  onClick={() => setSent(true)}
                >
                  {sent ? (
                    <>
                      <Check size={16} aria-hidden="true" /> Puanın gönderildi
                    </>
                  ) : complete ? (
                    "Puanını gönder"
                  ) : (
                    "Üçünü de puanla"
                  )}
                </button>
              </>
            )}
          </div>
          <div className="ad-tabs" role="group" aria-label="Uygulama bölümleri">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" aria-pressed={step === id} onClick={() => setStep(id)}>
                <Icon size={18} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Sits under the ticket button: the ticket also opens the networking app. */
export function TicketAppTeaser() {
  return (
    <a className="ep-teaser" href="#uygulama">
      <span className="ep-teaser-phone" aria-hidden="true">
        <small>Grubun hazır</small>
        <span>
          <img src="/brand/route-demo-ece.jpg" alt="" />
          <img src="/brand/route-demo-mert.jpg" alt="" />
          <i>Sen</i>
        </span>
      </span>
      <span>
        <strong>Networking uygulaması biletinle geliyor</strong>
        Kiminle tanışacağını şansa bırakma, Match grubunu bulsun.
        <u>Uygulamayı dene</u>
      </span>
    </a>
  );
}
