import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DeckApp, FiveTable } from "@/components/DeckPhone";
import { DeckShell, PhotoSlide, Slide, TrySlide } from "@/components/DeckShell";
import { kulisDemo, NightDemo, sahneDemo } from "@/components/EventNight";
import { UpcomingCard } from "@/components/HomeAgenda";
import { HeroVideo } from "@/components/HomeMotion";
import { onMap, TurkeyMap } from "@/components/TurkeyMap";
import { siteEvents, splitSiteEvents, todayInTurkey } from "@/lib/site-events";
import { wrappedNights } from "@/lib/wrapped-2026";

const slides = [
  ["acilis", "notwork"],
  ["inanc", "inancımız"],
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
/** The whole of notwork as a presentation. */
export function Deck() {
  return (
    <DeckShell slides={slides}>
      <Cover />
      <Belief />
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
      <TrySlide id="fast-dene" title="masaya otur" intro="Derdini söyle, dört kişi çözüm arasın.">
        <FiveTable />
      </TrySlide>
      <PhotoSlide
        id="kulis"
        photo={22}
        title="kulis"
        intro="İş hayatının konuşulmayanlarını isimsiz yazdığın, sahnede birlikte konuştuğumuz gece."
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
    </DeckShell>
  );
}

function Cover() {
  return (
    <section id="acilis" className="sn-slide">
      <div className="sn-rings">
        <HeroVideo />
      </div>
      <div className="ev-in">
        <h1>notwork</h1>
        <p>Gerçek hikayelerin anlatıldığı, doğru insanların tanıştığı geceler.</p>
        <a href="#inanc">
          Başla <ArrowRight size={20} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

/** What notwork and Nodes stand for, in the words used in the Nodes material. */
export function Belief() {
  return (
    <Slide id="inanc" tone="ink">
      <div className="sn-belief">
        <div>
          <h2>ntw.</h2>
          <strong lang="en">More human in an artificial world.</strong>
          <p>Yapaylaşan bir dünyada daha insani deneyimler.</p>
        </div>
        <div>
          <h2>nodes.</h2>
          <strong lang="en">The infrastructure for human connection.</strong>
          <p>İnsan ilişkilerinin teknolojik altyapısı.</p>
        </div>
      </div>
    </Slide>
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
export function Intelligence() {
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
  { id: "kulis", photo: 22, text: "İşteki sorununu isimsiz yaz, sahnede konuşalım." },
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

export function Nodes() {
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
        <Link to="/sunumlar" className="sn-link">
          Bütün sunumlar <ArrowUpRight size={20} aria-hidden="true" />
        </Link>
      </div>
    </Slide>
  );
}
