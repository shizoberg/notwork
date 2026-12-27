import "./Deck.css";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ArrowUpRight, Maximize } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { DeckApp, FiveTable } from "@/components/DeckPhone";
import { kulisDemo, NightDemo, sahneDemo } from "@/components/EventNight";
import { UpcomingCard } from "@/components/HomeAgenda";
import { HeroVideo } from "@/components/HomeMotion";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { onMap, TurkeyMap } from "@/components/TurkeyMap";
import { siteEvents, splitSiteEvents, todayInTurkey } from "@/lib/site-events";
import { wrappedNights } from "@/lib/wrapped-2026";

const slides = [
  ["acilis", "notwork"],
  ["geceler", "üç gece"],
  ["sahne", "sahne"],
  ["fast", "fast"],
  ["kulis", "kulis"],
  ["meslek", "meslek geceleri"],
  ["uygulama", "uygulama"],
  ["nodes", "Nodes"],
  ["nerede", "nerede?"],
  ["gel", "sıradaki"],
] as const;
type SlideId = (typeof slides)[number][0];

const goTo = (id: SlideId) => document.getElementById(id)?.scrollIntoView();

/** The whole of notwork as one scrolling presentation; every slide has something to try. */
export function Deck() {
  const [at, setAt] = useState(0);
  const deck = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setAt(slides.findIndex(([id]) => id === entry.target.id));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    deck.current?.querySelectorAll(".sn-slide").forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, []);

  const move = useCallback(
    (step: number) => {
      const next = slides[at + step];
      if (next) goTo(next[0]);
    },
    [at],
  );
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (
        (event.target as HTMLElement).closest("input, textarea, select, [role=menu], [role=dialog]")
      )
        return;
      const step = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      move(step);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home sn" ref={deck}>
        <Cover />
        <Nights />
        <Slide
          id="sahne"
          title="sahne"
          intro="Üç kişi çıkar, olmayan işini kendi ağzından anlatır."
        >
          <Points
            items={[
              ["10 dakika", "Her konuşmacı bir deneyimini ve ondan kalanı anlatır."],
              ["Mikrofon salonda", "Soru sorar, yorum yapar ya da kendi hikayeni anlatırsın."],
              ["Sonra tanışma", "Sunumlar bitince Match seni bir grupla buluşturur."],
            ]}
          />
          <NightDemo {...sahneDemo} />
        </Slide>
        <Slide id="fast" title="fast" intro="Daha az sahne, daha çok sohbet.">
          <Points
            items={[
              ["Beş kişilik masalar", "Derdini anlatırsın, masadakiler çözüm arar."],
              ["Yeni insanlar", "Match her turda seni başka bir grupla buluşturur."],
              ["DJ ve sohbet", "Müzik var, kartvizit yok."],
            ]}
          />
          <FiveTable />
        </Slide>
        <Slide
          id="kulis"
          title="kulis"
          intro="İşte yaşanan mobbingi isimsiz yazdığın, sahnede birlikte konuştuğumuz gece."
        >
          <Points
            items={[
              ["Adın görünmez", "Yazını telefonundan gönderirsin, ekrana isimsiz gelir."],
              ["Salon cevap verir", "Aynısını yaşayanlar ne yaptığını anlatır."],
              ["Uzman yorumu", "Bir psikolog veya avukat ikinci yorumu yapar."],
            ]}
          />
          <NightDemo {...kulisDemo} />
        </Slide>
        <Jobs />
        <Slide
          id="uygulama"
          title="gece telefonunda"
          intro="Kapıda kodu okut, uygulama gece boyunca yanında."
        >
          <DeckApp />
        </Slide>
        <Nodes />
        <Where />
        <Next />
      </main>
      <SiteFooter />
      <nav className="sn-bar" aria-label="Sunum">
        <button type="button" aria-label="Önceki" disabled={at === 0} onClick={() => move(-1)}>
          <ArrowUp size={20} aria-hidden="true" />
        </button>
        <span className="sn-now">
          {slides[at][1]}
          <i style={{ transform: `scaleX(${(at + 1) / slides.length})` }} />
        </span>
        <button
          type="button"
          aria-label="Sonraki"
          disabled={at === slides.length - 1}
          onClick={() => move(1)}
        >
          <ArrowDown size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="sn-full"
          aria-label="Tam ekran"
          onClick={() => {
            const root = document.documentElement;
            if (document.fullscreenElement) void document.exitFullscreen();
            else void root.requestFullscreen?.().catch(() => undefined);
          }}
        >
          <Maximize size={19} aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}

function Slide({
  id,
  title,
  intro,
  children,
}: {
  id: SlideId;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="sn-slide">
      <div className="ev-in">
        <header>
          <h2>{title}</h2>
          {intro && <p>{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}

function Points({ items }: { items: [title: string, text: string][] }) {
  return (
    <ul className="sn-points">
      {items.map(([title, text]) => (
        <li key={title}>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ul>
  );
}

function Cover() {
  return (
    <section id="acilis" className="sn-slide">
      <HeroVideo />
      <div className="ev-in">
        <h1>notwork</h1>
        <p>Gerçek hikayelerin anlatıldığı, doğru insanların tanıştığı geceler.</p>
        <button type="button" onClick={() => goTo("geceler")}>
          Başla <ArrowDown size={20} aria-hidden="true" />
        </button>
      </div>
    </section>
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
    <Slide id="geceler" title="üç gece, üç ayrı his" intro="Birine dokun.">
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
                  Dene <ArrowDown size={18} aria-hidden="true" />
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
    <Slide
      id="meslek"
      title="tek meslek, tek gece"
      intro="Aynı işi yapanları bir araya getiren özel geceler."
    >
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
    <Slide
      id="nodes"
      title="gece biter, bağlantı kalır"
      intro="Nodes, notwork'ün mobil uygulaması. Profilini oluştur, toplulukları keşfet, tanıştığın kişileri kaybetme."
    >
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
    <Slide
      id="nerede"
      title="hangi ay neredeyiz?"
      intro={`2026'da ${wrappedNights.length} gece yaptık. Çoğu İzmir'de, aralıkta Ankara ve Münih de katıldı. Bir ay seç.`}
    >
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
    <Slide id="gel" title="aynı odada buluşalım">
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
