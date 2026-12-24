import { Shuffle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { findPeople, workOf } from "@/lib/network-finder";
import { listPeople, type Member } from "@/lib/networking-api";

const needs = [
  { label: "Yazılımcı", query: "yazılımcı arıyorum" },
  { label: "Tasarımcı", query: "tasarımcı arıyorum" },
  { label: "Pazarlamacı", query: "pazarlama arıyorum" },
  { label: "Girişimci", query: "girişimci arıyorum" },
  { label: "Yatırımcı", query: "yatırımcı arıyorum" },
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

/** Ticket page: pick who you look for and get matched with someone registered in notwork.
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
    const passing = withPhoto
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
    <section ref={section} className="ep-app em" id="uygulama">
      <div className="em-ask">
        <h2>Kiminle tanışacaksın?</h2>
        <p>Kimi aradığını seç ya da yaz, notwork seni biriyle eşleştirsin.</p>
        <div className="em-needs" role="group" aria-label="Kimi arıyorsun?">
          {needs.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={loading}
              aria-pressed={need === item.label}
              onClick={() => look(item.label, item.query)}
            >
              {item.label}
            </button>
          ))}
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
              <p>
                Aradığın alan: <strong>{round.why}</strong>
              </p>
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

      {withPhoto.length > 0 && (
        <div className="em-people">
          <h3>notwork'te kayıtlı kişiler</h3>
          <ul tabIndex={0} aria-label="Kayıtlı kişiler">
            {withPhoto.map((item) => (
              <li key={item.id} data-on={matched && item.id === person?.id}>
                <Face person={item} />
                <span>{item.name.split(" ")[0]}</span>
              </li>
            ))}
          </ul>
          <p>
            Etkinlik gecesi Match, seni o gece gelenlerle eşleştirir.{" "}
            <Link to="/networking">Herkesi gör</Link>
          </p>
        </div>
      )}
    </section>
  );
}

/** Sits under the ticket button: the ticket also gets you matched. */
export function TicketMatchTeaser() {
  return (
    <a className="ep-teaser" href="#uygulama">
      <span className="ep-teaser-phone" aria-hidden="true">
        <small>Eşleştiniz</small>
        <span>
          <img src="/brand/route-demo-ece.jpg" alt="" />
          <i>Sen</i>
        </span>
      </span>
      <span>
        <strong>Match biletinle geliyor</strong>
        Kimi aradığını yaz, etkinlikte doğru kişiyle tanış.
        <u>Eşleşmeyi dene</u>
      </span>
    </a>
  );
}
