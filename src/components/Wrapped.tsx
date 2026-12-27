import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check, Pause, Play, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { FormField } from "@/components/FormField";
import { ShareBar } from "@/components/ShareBar";
import { cityEmoji } from "@/lib/city-emoji";
import { nameSize, shortDay } from "@/lib/night-card";
import { shareText } from "@/lib/share-code";
import { splitSiteEvents } from "@/lib/site-events";
import {
  crowdPhoto,
  wrapped,
  wrappedCode,
  wrappedCover,
  wrappedNights,
  wrappedTitle,
  type MyWrapped,
} from "@/lib/wrapped-2026";

const slideTime = 6500;
const december = wrappedNights.filter((night) => night.dateIso.startsWith("2026-12"));
const [favourite, second] = wrapped.venues;
const guesses = [second.name, favourite.name, wrapped.venues[2].name];

/** Counts up when its slide opens; the final number is there from the start for screen readers. */
function CountUp({ to }: { to: number }) {
  const [shown, setShown] = useState(to);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const part = Math.min(1, (now - start) / 1100);
      setShown(Math.round(to * (1 - (1 - part) ** 3)));
      if (part < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{to}</span>
    </>
  );
}

function VenueQuiz() {
  const [answer, setAnswer] = useState("");
  const top = wrapped.venues.slice(0, 3);
  return (
    <>
      <h2>en çok hangi mekanda buluştuk?</h2>
      {!answer ? (
        <div className="wr-guess">
          {guesses.map((venue) => (
            <button key={venue} type="button" onClick={() => setAnswer(venue)}>
              {venue}
            </button>
          ))}
        </div>
      ) : (
        <div className="wr-answer" role="status">
          <p>{answer === favourite.name ? "Bildin." : `Cevap ${favourite.name}.`}</p>
          <ol>
            {top.map((venue) => (
              <li
                key={venue.name}
                style={{ width: `${40 + (venue.nights / favourite.nights) * 60}%` }}
              >
                <span>{venue.name}</span> <b>{venue.nights} gece</b>
              </li>
            ))}
          </ol>
          <p>{wrapped.venues.length} farklı mekanda buluştuk.</p>
        </div>
      )}
    </>
  );
}

/** Someone's own year, laid out like a song: the line runs from the first night to the last. */
export function WrappedCard({ mine, play }: { mine: MyWrapped; play: ReactNode }) {
  const count = mine.nights.length;
  const title = wrappedTitle(count);
  return (
    <div
      className="nc wc"
      style={
        {
          "--name": `${nameSize(mine.name)}cqw`,
          "--played": count / wrappedNights.length,
        } as CSSProperties
      }
    >
      <div>
        <div className="nc-cover">
          <img src={wrappedCover(mine)} alt="" />
        </div>
        <strong>{mine.name}</strong>
        <span className="nc-job">{title.name}</span>
        <span className="nc-track" aria-hidden="true" />
        <div className="nc-foot">
          <span>
            <b>{count ? `${count} gece` : "2027"}</b>
            {title.text}
          </span>
          {play}
        </div>
        <small>notwork wrapped 2026</small>
      </div>
    </div>
  );
}

function NextNights() {
  const { upcoming } = splitSiteEvents();
  if (!upcoming.length) return null;
  return (
    <div className="wr-next">
      <h3>2027 başlıyor</h3>
      <ul>
        {upcoming.slice(0, 3).map((event) => (
          <li key={event.id}>
            <Link
              to={event.href ?? "/etkinlikler"}
              data-analytics-label={`Wrapped: bilet ${event.id}`}
            >
              <span className="emoji" aria-hidden="true">
                {cityEmoji(event.city)}
              </span>
              <span>
                <strong>{event.title}</strong>
                {shortDay(event.dateIso)}, {event.city}
                {event.price ? `, ${event.price}` : ""}
              </span>
              <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The year as a story: tap the sides, use the arrow keys, or let it run. */
export function WrappedStory() {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const [name, setName] = useState("");
  const [wrong, setWrong] = useState("");
  const [mine, setMine] = useState<MyWrapped | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pressed = useRef(0);

  const finish = (event: FormEvent) => {
    event.preventDefault();
    const clean = shareText(name, 24);
    if (!clean) return setWrong("Adını sadece harflerle yaz, link ya da numara olmasın.");
    setWrong("");
    setMine({ name: clean, nights: picked });
    setSlide((now) => now + 1);
  };

  // `stay` slides wait for an answer instead of moving on.
  const slides: { id: string; stay?: boolean; body: ReactNode }[] = [
    {
      id: "acilis",
      body: (
        <>
          <h1>
            <span>notwork</span> <span>wrapped</span> <span>2026</span>
          </h1>
          <p>Bu yıl neler oldu, beraber bakalım.</p>
        </>
      ),
    },
    {
      id: "tarihler",
      body: (
        <>
          <h2>2026&apos;da bu tarihlerde buluştuk</h2>
          <ol className="wr-dates">
            {wrappedNights.map((night) => {
              const [day, month] = shortDay(night.dateIso).split(" ");
              return (
                <li key={night.id} data-city={night.city}>
                  <time dateTime={night.dateIso}>
                    <b>{day}</b> {month}
                  </time>{" "}
                  <small>{night.city}</small>
                </li>
              );
            })}
          </ol>
        </>
      ),
    },
    {
      id: "aralik",
      body: (
        <>
          <h2>aralıkta 8 günde 3 şehir gezdik</h2>
          <ol className="wr-route">
            {december.map((night) => (
              <li key={night.id}>
                <span className="emoji" aria-hidden="true">
                  {cityEmoji(night.city)}
                </span>
                <span>
                  <strong>{night.city}</strong>
                  {shortDay(night.dateIso)}, {night.venue}
                </span>
              </li>
            ))}
          </ol>
        </>
      ),
    },
    { id: "mekan", stay: true, body: <VenueQuiz /> },
    {
      id: "katilim",
      body: (
        <>
          <h2>
            kapıdan en az
            <b className="wr-big">
              <CountUp to={wrapped.visits} />
            </b>
            kez girildi
          </h2>
          <p>
            {wrappedNights.filter((night) => night.people).length} gecenin toplamı. Münih ve Ankara
            bu sayıda yok.
          </p>
        </>
      ),
    },
    {
      id: "kalabalik",
      body: (
        <>
          <h2>
            yılın en kalabalık gecesi <span>{shortDay(wrapped.fullest.dateIso)}</span>
          </h2>
          <p>
            {wrapped.fullest.venue}, {wrapped.fullest.title}. {wrapped.fullest.people} kişi aynı
            salondaydı.
          </p>
        </>
      ),
    },
    {
      id: "sen",
      stay: true,
      body: (
        <>
          <h2>sen hangilerine geldin?</h2>
          <form onSubmit={finish} aria-label="Wrapped geceleri">
            <ul className="wr-pick">
              {wrappedNights.map((night, index) => {
                const on = picked.includes(index);
                return (
                  <li key={night.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setPicked(on ? picked.filter((item) => item !== index) : [...picked, index])
                      }
                    >
                      <img src={night.photo} alt="" />
                      <span>
                        <b>{shortDay(night.dateIso)}</b>
                        {night.city === "İzmir" ? night.venue : night.city}
                      </span>
                      {on && <Check size={20} aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="wr-name">
              <FormField label="Adın">
                <input
                  name="wrapped-name"
                  maxLength={24}
                  autoComplete="given-name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </FormField>
              <button type="submit">
                {picked.length ? "Wrapped'ımı göster" : "Hiç gelmedim, göster"}
                <ArrowRight size={20} aria-hidden="true" />
              </button>
            </div>
            <p role="alert">{wrong}</p>
          </form>
        </>
      ),
    },
    {
      id: "kart",
      stay: true,
      body: mine && (
        <div className="wr-mine">
          <WrappedCard
            mine={mine}
            play={
              <button
                type="button"
                aria-label="Baştan izle"
                data-analytics-label="Wrapped: baştan izle"
                onClick={() => go(0)}
              >
                <Play fill="currentColor" />
              </button>
            }
          />
          <div>
            <h2>{wrappedTitle(mine.nights.length).name}</h2>
            <ShareBar
              kind="wrapped"
              code={wrappedCode(mine)}
              label="Wrapped'ını gönder"
              text="notwork wrapped'ımı görüntüle:"
            />
            <NextNights />
          </div>
        </div>
      ),
    },
  ];
  const last = mine ? slides.length - 1 : slides.length - 2;
  const current = slides[slide];
  const go = (to: number) => setSlide(Math.max(0, Math.min(last, to)));
  const stopped = paused || held || Boolean(current.stay);

  // The story never moves by itself for people who asked for less motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);
  useEffect(() => {
    stage.current?.scrollTo(0, 0);
    // Moving on removes the button that was used, so the keyboard continues from the new slide.
    if (document.activeElement === document.body) stage.current?.focus({ preventScroll: true });
  }, [slide]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === "ArrowRight") go(slide + 1);
      if (event.key === "ArrowLeft") go(slide - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // A short tap on a side turns the page, a long press only holds the story.
  const side = (step: number) => ({
    onPointerDown: () => {
      pressed.current = Date.now();
      setHeld(true);
    },
    onPointerUp: () => setHeld(false),
    onPointerCancel: () => setHeld(false),
    onPointerLeave: () => setHeld(false),
    onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
    onClick: (event: { detail: number }) => {
      if (event.detail === 0 || Date.now() - pressed.current < 350) go(slide + step);
    },
  });

  return (
    <main className="wr" data-slide={current.id} data-stopped={stopped}>
      <div className="wr-top">
        <div className="wr-bars" aria-hidden="true">
          {slides.map((item, index) => (
            <i key={item.id} data-state={index < slide ? "done" : index === slide ? "now" : "next"}>
              <b
                key={String(index === slide)}
                style={{ animationDuration: `${slideTime}ms` }}
                onAnimationEnd={() => index === slide && !current.stay && go(slide + 1)}
              />
            </i>
          ))}
        </div>
        <div className="wr-tools">
          <span className="sr-only" aria-live="polite">
            {slide + 1} / {slides.length}
          </span>
          {!current.stay && (
            <button
              type="button"
              aria-label={paused ? "Devam et" : "Durdur"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? (
                <Play size={20} fill="currentColor" />
              ) : (
                <Pause size={20} fill="currentColor" />
              )}
            </button>
          )}
          <Link to="/wrapped" replace aria-label="Kapat">
            <X size={24} />
          </Link>
        </div>
      </div>
      <button
        type="button"
        className="wr-side"
        aria-label="Önceki"
        disabled={!slide}
        {...side(-1)}
      />
      <button
        type="button"
        className="wr-side"
        data-next
        aria-label="Sonraki"
        disabled={slide >= last}
        {...side(1)}
      />
      <div className="wr-shape" key={`shape-${current.id}`} aria-hidden="true">
        {current.id === "kalabalik" ? <img src={crowdPhoto} alt="" /> : <i />}
      </div>
      <div className="wr-stage" key={current.id} ref={stage} tabIndex={-1}>
        <div>{current.body}</div>
      </div>
    </main>
  );
}

/** What a friend sees after opening someone's wrapped link. */
export function SharedWrapped({ mine }: { mine: MyWrapped }) {
  return (
    <main className="wr" data-slide="kart">
      <div className="wr-top">
        <div className="wr-tools">
          <Link to="/" aria-label="Ana sayfa">
            <X size={24} />
          </Link>
        </div>
      </div>
      <div className="wr-shape" aria-hidden="true">
        <i />
      </div>
      <div className="wr-stage">
        <div className="wr-mine">
          <WrappedCard
            mine={mine}
            play={
              <Link
                to="/wrapped"
                search={{ izle: true }}
                aria-label="Seninkini izle"
                data-analytics-label="Wrapped: karttan izle"
              >
                <Play fill="currentColor" />
              </Link>
            }
          />
          <div>
            <h1>{mine.name} yılı böyle geçirdi</h1>
            <Link
              to="/wrapped"
              search={{ izle: true }}
              className="wr-go"
              data-analytics-label="Wrapped: kendininkini izle"
            >
              Seninkini izle <ArrowRight size={20} aria-hidden="true" />
            </Link>
            <NextNights />
          </div>
        </div>
      </div>
    </main>
  );
}
