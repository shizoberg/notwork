import "./Deck.css";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DeckApp, FiveTable } from "@/components/DeckPhone";
import { kulisDemo, NightDemo, sahneDemo } from "@/components/EventNight";
import { UpcomingCard } from "@/components/HomeAgenda";
import { HeroVideo } from "@/components/HomeMotion";
import { SiteNav } from "@/components/SiteNav";
import { onMap, TurkeyMap } from "@/components/TurkeyMap";
import { siteEvents, splitSiteEvents, todayInTurkey } from "@/lib/site-events";
import { wrappedNights } from "@/lib/wrapped-2026";

const slides = [
  ["acilis", "notwork"],
  ["vizyon", "vizyonumuz"],
  ["misyon", "misyonumuz"],
  ["geceler", "üç gece"],
  ["sahne", "sahne"],
  ["sahne-dene", "sahneyi dene"],
  ["fast", "fast"],
  ["fast-dene", "masayı dene"],
  ["kulis", "kulis"],
  ["kulis-dene", "kulisi dene"],
  ["meslek", "meslek geceleri"],
  ["zeka", "app vizyonumuz"],
  ["uygulama", "uygulama"],
  ["nodes", "Nodes"],
  ["kareler", "geceden kareler"],
  ["nerede", "nerede?"],
  ["gel", "sıradaki"],
] as const;
type SlideId = (typeof slides)[number][0];

const CurrentSlide = createContext<SlideId>("acilis");

/** The whole of notwork as a sideways presentation: one screen per slide, swipe or use the arrows. */
export function Deck() {
  const [at, setAt] = useState(0);
  const deck = useRef<HTMLElement>(null);
  const target = useRef(0);

  const goTo = useCallback((index: number) => {
    const node = deck.current;
    if (!node) return;
    target.current = Math.max(0, Math.min(slides.length - 1, index));
    node.scrollTo({ left: target.current * node.clientWidth });
  }, []);

  useEffect(() => {
    const node = deck.current;
    if (!node) return;
    let settle = 0;
    const onScroll = () => {
      const now = Math.round(node.scrollLeft / node.clientWidth);
      setAt(now);
      clearTimeout(settle);
      settle = window.setTimeout(() => (target.current = now), 160);
    };
    // A mouse wheel turns one slide at a time, unless the slide itself still has room to scroll.
    let quietUntil = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const slide = (event.target as HTMLElement).closest<HTMLElement>(".sn-slide");
      if (slide && getComputedStyle(slide).overflowY !== "hidden") {
        const room =
          event.deltaY > 0
            ? slide.scrollHeight - slide.clientHeight - slide.scrollTop
            : slide.scrollTop;
        if (room > 2) return;
      }
      event.preventDefault();
      const turning = event.timeStamp < quietUntil;
      quietUntil = event.timeStamp + (turning ? 140 : 650);
      if (!turning && Math.abs(event.deltaY) > 4) goTo(target.current + Math.sign(event.deltaY));
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (
        (event.target as HTMLElement).closest("input, textarea, select, [role=menu], [role=dialog]")
      )
        return;
      const step = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      goTo(target.current + step);
    };
    const onResize = () =>
      node.scrollTo({ left: target.current * node.clientWidth, behavior: "instant" });
    node.addEventListener("scroll", onScroll, { passive: true });
    node.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    node.dataset.ready = "";
    onScroll();
    return () => {
      clearTimeout(settle);
      node.removeEventListener("scroll", onScroll);
      node.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [goTo]);

  return (
    <CurrentSlide.Provider value={slides[at][0]}>
      <div className="sn-page">
        <SiteNav />
        <main className="home sn" ref={deck}>
          <Cover onStart={() => goTo(1)} />
          <Vision />
          <Mission />
          <Nights />
          <PhotoSlide
            id="sahne"
            photo={24}
            title="sahne"
            intro="Üç kişi çıkar, olmayan işini kendi ağzından anlatır."
            points={["Kişi başı 10 dakika", "Mikrofon salona da uzanır", "Sonra Match ile tanışma"]}
          />
          <TrySlide id="sahne-dene" title="mikrofon sende" intro="Hikayeyi oku, sorunu sor.">
            <NightDemo {...sahneDemo} />
          </TrySlide>
          <PhotoSlide
            id="fast"
            photo={3}
            title="fast"
            intro="Daha az sahne, daha çok sohbet."
            points={["Beş kişilik masalar", "Her turda yeni bir grup", "DJ var, kartvizit yok"]}
          />
          <TrySlide
            id="fast-dene"
            title="masaya otur"
            intro="Derdini söyle, dört kişi çözüm arasın."
          >
            <FiveTable />
          </TrySlide>
          <PhotoSlide
            id="kulis"
            photo={22}
            title="kulis"
            intro="İşte yaşanan mobbingi isimsiz yazdığın, sahnede birlikte konuştuğumuz gece."
            points={["Adın hiç görünmez", "Salon cevap verir", "Psikolog veya avukat yorumlar"]}
          />
          <TrySlide id="kulis-dene" title="isimsiz yaz" intro="Gönder, sahnede okunsun.">
            <NightDemo {...kulisDemo} />
          </TrySlide>
          <Jobs />
          <Intelligence />
          <Slide id="uygulama">
            <header>
              <h2>gece telefonunda</h2>
              <p>Kapıda kodu okut, uygulama gece boyunca yanında.</p>
            </header>
            <DeckApp />
          </Slide>
          <Nodes />
          <Moments />
          <Where />
          <Next />
        </main>
        <nav className="sn-bar" aria-label="Sunum">
          <button
            type="button"
            aria-label="Önceki"
            disabled={at === 0}
            onClick={() => goTo(at - 1)}
          >
            <ArrowLeft size={22} aria-hidden="true" />
          </button>
          <span className="sn-now" aria-live="polite">
            {slides[at][1]}
            <i style={{ transform: `scaleX(${(at + 1) / slides.length})` }} />
          </span>
          <button
            type="button"
            aria-label="Sonraki"
            disabled={at === slides.length - 1}
            onClick={() => goTo(at + 1)}
          >
            <ArrowRight size={22} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="sn-full"
            aria-label="Tam ekran"
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void document.documentElement.requestFullscreen?.().catch(() => undefined);
            }}
          >
            <Maximize size={19} aria-hidden="true" />
          </button>
        </nav>
      </div>
    </CurrentSlide.Provider>
  );
}

function Slide({
  id,
  className = "",
  children,
}: {
  id: SlideId;
  className?: string;
  children: ReactNode;
}) {
  const on = useContext(CurrentSlide) === id;
  return (
    <section id={id} className={`sn-slide ${className}`} data-on={on || undefined}>
      <div className="ev-in">{children}</div>
    </section>
  );
}

/** Text on colour next to a tall photo; on phones the photo fills the screen behind the text. */
function PhotoSlide({
  id,
  photo,
  title,
  intro,
  points,
}: {
  id: SlideId;
  photo: number;
  title: string;
  intro: string;
  points: string[];
}) {
  return (
    <Slide id={id} className="sn-photo">
      <figure>
        <img src={`/community/${photo}.jpg`} alt="" />
      </figure>
      <div className="sn-copy">
        <h2>{title}</h2>
        <p>{intro}</p>
        <ul>
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </Slide>
  );
}

function TrySlide({
  id,
  title,
  intro,
  children,
}: {
  id: SlideId;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <Slide id={id} className="sn-try">
      <header>
        <h2>{title}</h2>
        <p>{intro}</p>
      </header>
      {children}
    </Slide>
  );
}

function Cover({ onStart }: { onStart: () => void }) {
  return (
    <section id="acilis" className="sn-slide">
      <div className="sn-rings">
        <HeroVideo />
      </div>
      <div className="ev-in">
        <h1>notwork</h1>
        <p>Gerçek hikayelerin anlatıldığı, doğru insanların tanıştığı geceler.</p>
        <button type="button" onClick={onStart}>
          Başla <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

function Vision() {
  return (
    <Slide id="vizyon">
      <div className="sn-rings">
        <img src="/community/25.jpg" alt="" />
      </div>
      <header>
        <h2>kimse odada yalnız kalmasın</h2>
        <p>
          Vizyonumuz, doğru insanla tanışmanın şansa kalmadığı bir dünya. Kimseyi tanımadan girdiğin
          odadan bir arkadaşla, bir ortakla ya da yeni bir işle çık.
        </p>
      </header>
    </Slide>
  );
}

const promises = [
  {
    name: "hatanı saklama",
    text: "Sahnede başarı değil, olmayan işler ve onlardan kalanlar anlatılır.",
  },
  {
    name: "tek gel, tek kalma",
    text: "Match, ne aradığına göre seni küçük bir grupla buluşturur.",
  },
  {
    name: "bağını koparma",
    text: "Gece biter, tanıştığın insanlarla sohbet Nodes'ta sürer.",
  },
];
function Mission() {
  const [open, setOpen] = useState(0);
  return (
    <Slide id="misyon">
      <header>
        <h2>hatayı konuşur, insanı buluştururuz</h2>
        <p>Misyonumuz, gerçek hikayelere sahne açmak ve doğru insanları aynı masaya oturtmak.</p>
      </header>
      <ul className="sn-vows">
        {promises.map((promise, index) => (
          <li key={promise.name} data-open={open === index}>
            <button type="button" aria-expanded={open === index} onClick={() => setOpen(index)}>
              <strong>{promise.name}</strong>
              {open === index && <span>{promise.text}</span>}
            </button>
          </li>
        ))}
      </ul>
    </Slide>
  );
}

/** Example people around you; each choice links you to the ones who can help. */
const people = [
  { x: 50, y: 11, job: "yazılımcı", fits: ["ortak"] },
  { x: 85, y: 30, job: "kurucu", fits: ["iş", "arkadaş"] },
  { x: 84, y: 71, job: "tasarımcı", fits: ["ortak", "arkadaş"] },
  { x: 50, y: 90, job: "yatırımcı", fits: ["yatırım"] },
  { x: 16, y: 71, job: "pazarlamacı", fits: ["ortak", "arkadaş"] },
  { x: 15, y: 30, job: "ekip lideri", fits: ["iş", "yatırım"] },
];
const wishes = ["ortak", "iş", "yatırım", "arkadaş"];
function Intelligence() {
  const [wish, setWish] = useState(wishes[0]);
  return (
    <Slide id="zeka">
      <header>
        <h2>human connection intelligence</h2>
        <p>
          App vizyonumuz, insan bağını anlayan bir teknoloji. Etkinliklere özel yazılımımız kimin ne
          aradığını öğrenir, doğru insanları buluşturur. Amacımız seni ekranda tutmak değil, doğru
          sohbete götürmek.
        </p>
      </header>
      <div className="sn-mind">
        <div className="sn-wishes" role="group" aria-label="Ne arıyorsun?">
          {wishes.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={wish === name}
              onClick={() => setWish(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="sn-web">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {people.map((one) => (
              <line
                key={one.job}
                x1="50"
                y1="50"
                x2={one.x}
                y2={one.y}
                pathLength={1}
                data-fit={one.fits.includes(wish) || undefined}
              />
            ))}
          </svg>
          <b>sen</b>
          {people.map((one) => (
            <span
              key={one.job}
              style={{ left: `${one.x}%`, top: `${one.y}%` }}
              data-fit={one.fits.includes(wish) || undefined}
            >
              {one.job}
            </span>
          ))}
          <p className="sr-only" role="status">
            {people
              .filter((one) => one.fits.includes(wish))
              .map((one) => one.job)
              .join(", ")}
          </p>
        </div>
        <small>Kişiler örnek.</small>
      </div>
    </Slide>
  );
}

const moments = [6, 19, 9, 2, 15, 18, 20, 11];
function Moments() {
  return (
    <Slide id="kareler">
      <h2>kartvizit yok, sohbet var</h2>
      <ul className="sn-wall">
        {moments.map((photo) => (
          <li key={photo}>
            <img src={`/community/${photo}.jpg`} alt="" loading="lazy" />
          </li>
        ))}
      </ul>
    </Slide>
  );
}

const nights = [
  { id: "sahne", photo: 14, text: "Başarısızlık hikayeleri dinle, sonra tanış." },
  { id: "fast", photo: 2, text: "Küçük masalarda hızlı tanış, bol bol konuş." },
  { id: "kulis", photo: 22, text: "Mobbingi isimsiz yaz, sahnede konuşalım." },
] as const;
function Nights() {
  const [open, setOpen] = useState(0);
  return (
    <Slide id="geceler">
      <header>
        <h2>üç gece, üç ayrı his</h2>
        <p>Birine dokun.</p>
      </header>
      <ul className="sn-doors">
        {nights.map((night, index) => (
          <li key={night.id} data-open={open === index}>
            <img src={`/community/${night.photo}.jpg`} alt="" />
            <button type="button" aria-expanded={open === index} onClick={() => setOpen(index)}>
              {night.id}
            </button>
            {open === index && (
              <div>
                <p>{night.text}</p>
                <a href={`#${night.id}`}>
                  Yakından bak <ArrowRight size={18} aria-hidden="true" />
                </a>
              </div>
            )}
          </li>
        ))}
      </ul>
    </Slide>
  );
}

const jobs = [
  ["notpharmacy", "Eczacılar ve sağlık perakendesi"],
  ["notdoctor", "Doktorlar ve sağlık girişimleri"],
  ["notarchitecture", "Mimarlar ve tasarımcılar"],
];
function Jobs() {
  return (
    <Slide id="meslek">
      <header>
        <h2>tek meslek, tek gece</h2>
        <p>Aynı işi yapanları bir araya getiren özel geceler.</p>
      </header>
      <ul className="sn-jobs">
        {jobs.map(([name, text]) => (
          <li key={name}>
            <h3>{name}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
      <Link to="/sponsor" className="sn-link">
        Markan için gece planla <ArrowUpRight size={20} aria-hidden="true" />
      </Link>
    </Slide>
  );
}

function Nodes() {
  const [open, setOpen] = useState(false);
  return (
    <Slide id="nodes">
      <header>
        <h2>gece biter, bağlantı kalır</h2>
        <p>Nodes, notwork'ün mobil uygulaması. Profilini oluştur, tanıştığın kişileri kaybetme.</p>
      </header>
      <a
        className="sn-link"
        href="https://nodes-app.com/"
        target="_blank"
        rel="noopener noreferrer"
      >
        nodes-app.com <ArrowUpRight size={20} aria-hidden="true" />
      </a>
      <div className="sn-phone sn-nodes">
        <div className="sn-screen">
          {open ? (
            <iframe
              title="Nodes, örnek verilerle"
              src="/nodes-app/index.html?v=20261021"
              sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
            />
          ) : (
            <button type="button" onClick={() => setOpen(true)}>
              <strong>nodes</strong>
              <span>Uygulamayı aç</span>
            </button>
          )}
        </div>
      </div>
    </Slide>
  );
}

type Night = {
  id: string;
  dateIso: string;
  title: string;
  city: string;
  venue: string;
  people?: number;
  over?: boolean;
};
// 2026 from the published year list, later nights from the live agenda.
const allNights: Night[] = [
  ...wrappedNights,
  ...siteEvents.filter((event) => event.published && event.dateIso >= "2027"),
].sort((a, b) => a.dateIso.localeCompare(b.dateIso));
const months = [...new Set(allNights.map((night) => night.dateIso.slice(0, 7)))];
const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("tr", { timeZone: "UTC", ...options }).format(new Date(iso));

function Where() {
  const [month, setMonth] = useState(() => {
    const now = todayInTurkey();
    return (allNights.find((night) => night.dateIso >= now) ?? allNights.at(-1)!).dateIso.slice(
      0,
      7,
    );
  });
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = strip.current;
    const chosen = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && chosen)
      row.scrollTo({ left: chosen.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2 });
  }, [month]);
  const list = allNights.filter((night) => night.dateIso.startsWith(month));
  const cities = [...new Set(list.map((night) => night.city))];
  const abroad = cities.filter((city) => !onMap(city));
  return (
    <Slide id="nerede">
      <header>
        <h2>hangi ay neredeyiz?</h2>
        <p>{`2026'da ${wrappedNights.length} gece yaptık. Çoğu İzmir'de. Bir ay seç.`}</p>
      </header>
      <div className="sn-months" ref={strip} role="group" aria-label="Ay">
        {months.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === month}
            onClick={() => setMonth(item)}
          >
            {format(`${item}-01`, { month: "long" })}
            <span>{item.slice(0, 4)}</span>
          </button>
        ))}
      </div>
      <div className="sn-where">
        <TurkeyMap active={cities} />
        <ul key={month} aria-live="polite">
          {list.map((night) => (
            <li key={night.id}>
              <time dateTime={night.dateIso}>{format(night.dateIso, { day: "numeric" })}</time>
              <div>
                <h3>{night.title}</h3>
                <p>
                  {night.city}, {night.venue}
                  {night.people && ` · ${night.people}${night.over ? "+" : ""} kişi`}
                </p>
              </div>
            </li>
          ))}
          {abroad.length > 0 && (
            <li className="sn-abroad">{abroad.join(", ")} bu haritanın dışında.</li>
          )}
        </ul>
      </div>
    </Slide>
  );
}

function Next() {
  const { upcoming } = splitSiteEvents();
  return (
    <Slide id="gel">
      <header>
        <h2>aynı odada buluşalım</h2>
      </header>
      {upcoming.length > 0 && (
        <ul className="sn-next">
          {upcoming.slice(0, 3).map((event) => (
            <UpcomingCard key={event.id} event={event} language="tr" />
          ))}
        </ul>
      )}
      <div className="sn-links">
        <Link to="/etkinlikler" className="sn-link">
          Bütün etkinlikler <ArrowUpRight size={20} aria-hidden="true" />
        </Link>
        <Link to="/sunum-yukle" className="sn-link">
          Sahneye çık <ArrowUpRight size={20} aria-hidden="true" />
        </Link>
        <Link to="/sponsor" className="sn-link">
          Sponsor ol <ArrowUpRight size={20} aria-hidden="true" />
        </Link>
      </div>
    </Slide>
  );
}
