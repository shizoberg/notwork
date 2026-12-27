import { Shuffle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { findPeople, workOf } from "@/lib/network-finder";
import { listPeople, type Member } from "@/lib/networking-api";

const needs = [
  { emoji: "💻", label: "Yazılımcı", query: "yazılımcı arıyorum" },
  { emoji: "🎨", label: "Tasarımcı", query: "tasarımcı arıyorum" },
  { emoji: "📣", label: "Pazarlamacı", query: "pazarlama arıyorum" },
  { emoji: "🚀", label: "Girişimci", query: "girişimci arıyorum" },
  { emoji: "💸", label: "Yatırımcı", query: "yatırımcı arıyorum" },
];
const openers = [
  "Yarım bıraktığın hangi projeye geri dönmek isterdin?",
  "Son dönemde yaptığın en öğretici hata neydi?",
  "Birlikte çalıştığın en iyi ekip neyi farklı yapıyordu?",
  "Bir projede hangi işi hep sen üstleniyorsun?",
];
const spinTime = 1900;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toLocaleLowerCase("tr");

function Face({ person }: { person: Member }) {
  const [broken, setBroken] = useState(false);
  return person.photoUrl && !broken ? (
    <img src={person.photoUrl} alt="" decoding="async" onError={() => setBroken(true)} />
  ) : (
    <b aria-hidden="true">{initials(person.name)}</b>
  );
}

type Round = { id: number; reel: Member[]; why: string };

/** Pick who you look for, or roll the dice, and get matched with someone registered in notwork.
    Runs in the browser; nothing the visitor writes is sent. */
export function EventMatch() {
  const [people, setPeople] = useState<Member[]>([]);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState("");
  const [need, setNeed] = useState("");
  const [found, setFound] = useState<{ person: Member; why: string }[]>([]);
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState<Round | null>(null);
  const [matched, setMatched] = useState(false);
  const [missed, setMissed] = useState(false);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reel = useRef<HTMLDivElement>(null);

  // The list loads as the visitor gets close to this part of the page.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        listPeople()
          .then((rows) => setPeople(rows.filter((row) => row.name)))
          .catch(() => setFailed(true));
      },
      { rootMargin: "700px 0px" },
    );
    if (section.current) observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  // On a phone the fixed ticket and WhatsApp buttons step aside while matching fills the screen.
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

  const withPhoto = people.filter((person) => person.photoUrl);
  const person = round?.reel.at(-1);

  const spinTo = (target: Member, why: string) => {
    const passing = (withPhoto.length > 3 ? withPhoto : people)
      .filter((other) => other.id !== target.id && other.id !== person?.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 7);
    setMatched(false);
    setMissed(false);
    setRound((last) => ({
      id: (last?.id ?? 0) + 1,
      reel: [...(person ? [person] : []), ...passing, target],
      why,
    }));
    stage.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  // The faces roll past and slow down on the match.
  useLayoutEffect(() => {
    if (!round || !reel.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMatched(true);
      return;
    }
    const roll = reel.current.animate(
      [
        { transform: "translateY(0)" },
        { transform: `translateY(${-100 * (round.reel.length - 1)}%)` },
      ],
      { duration: spinTime, easing: "cubic-bezier(.3, 0, .1, 1)", fill: "both" },
    );
    const timer = setTimeout(() => setMatched(true), spinTime);
    return () => {
      clearTimeout(timer);
      roll.cancel();
    };
  }, [round]);

  const surprise = () => {
    const shuffled = people
      .filter((other) => other.id !== person?.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 24);
    if (!shuffled.length) return;
    setNeed("sürpriz");
    setFound(shuffled.map((other) => ({ person: other, why: "" })));
    setTurn(0);
    spinTo(shuffled[0], "");
  };
  const look = (label: string, query: string) => {
    const results = findPeople(query, people, 24);
    // People with a photo first, otherwise in order of fit.
    results.sort((a, b) => Number(!!b.person.photoUrl) - Number(!!a.person.photoUrl));
    setNeed(label);
    setFound(results);
    setTurn(0);
    if (results.length) spinTo(results[0].person, results[0].why);
    else {
      setRound(null);
      setMatched(false);
      setMissed(true);
    }
  };
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    look(draft.trim(), draft);
  };
  const next = () => {
    const at = (turn + 1) % found.length;
    setTurn(at);
    spinTo(found[at].person, found[at].why);
  };
  const loading = people.length === 0;

  return (
    <section ref={section} className="em" id="uygulama">
      <div className="em-in">
        <div className="em-ask">
          <h2>tek geldiğin için üzülme</h2>
          <p>
            Kapıda kimseyi tanımak zorunda değilsin. Kimi aradığını seç, notwork seni eşleştirsin.
          </p>
          <div className="em-needs" role="group" aria-label="Kimi arıyorsun?">
            {needs.map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={loading}
                aria-pressed={need === item.label}
                onClick={() => look(item.label, item.query)}
              >
                <span className="emoji" aria-hidden="true">
                  {item.emoji}
                </span>
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className="em-dice"
              disabled={loading}
              aria-pressed={need === "sürpriz"}
              onClick={surprise}
            >
              <span className="emoji" aria-hidden="true">
                🎲
              </span>
              Şaşırt beni
            </button>
          </div>
          <form onSubmit={onSubmit}>
            <input
              aria-label="Kimi arıyorsun?"
              placeholder="Örneğin avukat, mimar"
              required
              minLength={2}
              maxLength={80}
              autoComplete="off"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="submit" disabled={loading}>
              Eşleş
            </button>
          </form>
          <p className="em-note">
            Kartlar notwork&apos;e kayıtlı kişilerden gelir. Gecede Match, seni o akşam gelenlerle
            eşleştirir. <Link to="/networking">Herkesi gör</Link>
          </p>
        </div>

        <div ref={stage} className="em-stage" data-matched={matched}>
          <div className="em-pair">
            <div className="em-card em-you">
              <b>sen</b>
              <span>
                <strong>{need ? need : "?"}</strong>
                {need ? "arıyorsun" : "Kimi arıyorsun?"}
              </span>
            </div>
            <div className="em-card em-them" aria-hidden={!matched}>
              {round && person ? (
                <>
                  <div
                    ref={reel}
                    key={round.id}
                    className="em-reel"
                    style={{ transform: `translateY(${-100 * (round.reel.length - 1)}%)` }}
                  >
                    {round.reel.map((item, index) => (
                      <div key={`${item.id}-${index}`}>
                        <Face person={item} />
                      </div>
                    ))}
                  </div>
                  {matched && (
                    <span>
                      <strong>{person.name.toLocaleLowerCase("tr")}</strong>
                      {workOf(person)}
                    </span>
                  )}
                </>
              ) : (
                <b>?</b>
              )}
            </div>
            {matched && <p className="em-stamp">eşleştiniz!</p>}
          </div>
          <div className="em-talk" role="status">
            {failed ? (
              <p>Kişiler şu an yüklenemedi. Sayfayı yenileyip tekrar dene.</p>
            ) : missed ? (
              <p>Bu alanda kimse çıkmadı. Bir meslek yaz, örneğin avukat.</p>
            ) : matched && round && person ? (
              <>
                {round.why && (
                  <p>
                    Aradığın alan: <strong>{round.why}</strong>
                  </p>
                )}
                <p>İlk soru hazır: {openers[round.id % openers.length]}</p>
              </>
            ) : round ? (
              <p>Sana uygun kişi aranıyor</p>
            ) : (
              <p>Bir seçim yap, kartın açılsın.</p>
            )}
          </div>
          {matched && found.length > 1 && (
            <button type="button" className="em-next" onClick={next}>
              <Shuffle size={19} aria-hidden="true" /> Başka biriyle eşleş
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/** Above the tickets, so it is on screen before any scrolling. */
export function TicketMatchTeaser() {
  return (
    <a className="ep-teaser" href="#uygulama">
      <span className="emoji" aria-hidden="true">
        🤝
      </span>
      <span>
        <strong>Tek mi geliyorsun? Üzülme</strong>
        Match biletinle geliyor, grubunu o bulur.
      </span>
      <b>Eşleş</b>
    </a>
  );
}
