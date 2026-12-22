import { Check, Cloud, Sparkles, UserRound, UsersRound } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

// A small working copy of the event-night app. Everything stays in this component's state:
// nothing is sent or stored, and the people and answers are examples.
const roles = ["Tasarımcı", "Yazılımcı", "Kurucu", "Pazarlamacı"] as const;
const goals = ["Ekip arkadaşı", "Yeni müşteri", "Fikir ortağı"] as const;
type Goal = (typeof goals)[number];

const people = {
  deniz: { name: "Deniz", job: "Ürün tasarımcısı", image: "/brand/route-demo-deniz.jpg" },
  ece: { name: "Ece", job: "Eğitim girişimi kurucusu", image: "/brand/route-demo-ece.jpg" },
  mert: { name: "Mert", job: "Yazılım geliştirici", image: "/brand/route-demo-mert.jpg" },
  selin: { name: "Selin", job: "Marka yöneticisi", image: "/nodes-app/assets/selin.jpg" },
  bora: { name: "Bora", job: "Veri analisti", image: "/nodes-app/assets/bora.jpg" },
};
type Person = keyof typeof people;
const groups: Record<Goal, { members: [Person, Person]; question: string }[]> = {
  "Ekip arkadaşı": [
    {
      members: ["mert", "deniz"],
      question: "Birlikte çalıştığın en iyi ekip neyi farklı yapıyordu?",
    },
    { members: ["bora", "ece"], question: "Bir projede hangi işi hep sen üstleniyorsun?" },
  ],
  "Yeni müşteri": [
    { members: ["selin", "ece"], question: "İlk müşterini nasıl bulmuştun?" },
    { members: ["bora", "selin"], question: "Müşterinden duyduğun en şaşırtıcı cümle neydi?" },
  ],
  "Fikir ortağı": [
    { members: ["ece", "bora"], question: "Yarım bıraktığın hangi fikre geri dönmek isterdin?" },
    { members: ["deniz", "mert"], question: "Son dönemde yaptığın en öğretici hata neydi?" },
  ],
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

const steps = [
  {
    id: "profil",
    tab: "Profil",
    icon: UserRound,
    title: "Kendini anlat",
    text: "Ne yaptığını ve kimi aradığını seç.",
  },
  {
    id: "match",
    tab: "Match",
    icon: UsersRound,
    title: "Grubunla tanış",
    text: "Aradığın kişilere yakın iki kişiyle eşleş.",
  },
  {
    id: "cloud",
    tab: "Wordcloud",
    icon: Cloud,
    title: "Salona cevap ver",
    text: "Bir kelime yaz, ekranda büyüdüğünü gör.",
  },
  {
    id: "five",
    tab: "Five",
    icon: Sparkles,
    title: "Fikirleri puanla",
    text: "Takımların ürettiği fikirlere puan ver.",
  },
] as const;
type StepId = (typeof steps)[number]["id"];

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
  const [goal, setGoal] = useState<Goal>("Fikir ortağı");
  const [round, setRound] = useState(0);
  const [searching, setSearching] = useState(false);
  const [words, setWords] = useState(startWords);
  const [draft, setDraft] = useState("");
  const [mine, setMine] = useState("");
  const [scores, setScores] = useState<Record<string, number>>({});
  const [sent, setSent] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const group = groups[goal][round % groups[goal].length];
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
    <section className="ep-app" id="uygulama">
      <div className="ad-text">
        <h2>Uygulamayı dene</h2>
        <p>
          Biletinle gelen networking uygulaması. İndirmiyorsun, etkinlik gecesi telefonunun
          tarayıcısında açılıyor.
        </p>
        <ol>
          {steps.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={step === item.id}
                onClick={() => setStep(item.id)}
              >
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </button>
            </li>
          ))}
        </ol>
        <small>Kişiler ve cevaplar örnektir, yazdıkların kaydedilmez.</small>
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
                  options={goals}
                  value={goal}
                  onChange={(next) => {
                    setGoal(next);
                    setRound(0);
                  }}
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
                    {Object.values(people).map((person) => (
                      <img key={person.name} src={person.image} alt="" />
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
                        {role} · {goal} arıyor
                      </small>
                    </span>
                  </span>
                  {group.members.map((id) => (
                    <span key={id} className="app-person">
                      <img src={people[id].image} alt="" width={40} height={40} />
                      <span>
                        {people[id].name}
                        <small>{people[id].job}</small>
                      </span>
                    </span>
                  ))}
                  <span className="app-note">{group.question}</span>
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
            {steps.map(({ id, tab, icon: Icon }) => (
              <button key={id} type="button" aria-pressed={step === id} onClick={() => setStep(id)}>
                <Icon size={18} aria-hidden="true" />
                {tab}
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
          <img src={people.ece.image} alt="" />
          <img src={people.mert.image} alt="" />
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
