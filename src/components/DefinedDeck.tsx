import { ArrowRight, Check, X } from "lucide-react";
import { useState, type PointerEvent } from "react";
import { DeckShell, Slide } from "@/components/DeckShell";
import { whatsapp } from "@/lib/contact-message";
import { siteEvents } from "@/lib/site-events";
import { wrapped, wrappedNights } from "@/lib/wrapped-2026";
import "./DefinedDeck.css";

const slides = [
  ["d-kapak", "defined"],
  ["d-fikir", "fikir"],
  ["d-alan", "alanda"],
  ["d-uygulama", "uygulamada"],
  ["d-video", "ilk yudum"],
  ["d-duyuru", "duyuru"],
  ["d-ocak", "ocak"],
  ["d-kosu", "ek teklif"],
  ["d-son", "başlayalım"],
] as const;

type Item = { name: string; text: string };
function Tabs({
  label,
  items,
  at,
  onPick,
}: {
  label: string;
  items: readonly Item[];
  at: number;
  onPick: (index: number) => void;
}) {
  return (
    <div className="dd-tabs" role="group" aria-label={label}>
      {items.map((item, index) => (
        <button
          key={item.name}
          type="button"
          aria-pressed={at === index}
          onClick={() => onPick(index)}
        >
          {item.name}
        </button>
      ))}
    </div>
  );
}

const scenes = [
  {
    name: "karşılama",
    photo: "/community/11.jpg",
    text: "Kapıda ilk durak defined masası. Gelen tadar, kahvesiyle içeri girer.",
  },
  {
    name: "duvar",
    photo: "/community/7.jpg",
    text: "Fotoğrafı en çok çekilen köşe. Kartta senin sorun durur, cevabı insanlar verir.",
  },
  {
    name: "sahne",
    photo: "/defined/sahne.jpg",
    text: "Bütün salon aynı ekrana bakarken defined'ı sahnede biz anlatırız.",
  },
  {
    name: "yaka kartı",
    photo: "/community/10.jpg",
    text: "Gece boyunca herkesin üstünde, her tanışmanın içinde.",
  },
  {
    name: "hediye",
    photo: "/community/12.jpg",
    text: "Çıkışta kahve eve gider. Gece tanıştığını ertesi sabah kendi mutfağında yapar.",
  },
];

/** A bottle the visitor can drag around the photo. */
function Bottle({ x, y, width }: { x: number; y: number; width: number }) {
  const [move, setMove] = useState({ x: 0, y: 0 });
  const [from, setFrom] = useState<{ x: number; y: number } | null>(null);
  const drag = (event: PointerEvent<HTMLImageElement>) => {
    if (from) setMove({ x: event.clientX - from.x, y: event.clientY - from.y });
  };
  return (
    <img
      className="dd-bottle"
      src="/defined/sise.webp"
      alt=""
      draggable={false}
      style={{
        left: `${x}%`,
        bottom: `${100 - y}%`,
        width: `${width}%`,
        translate: `${move.x}px ${move.y}px`,
      }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        setFrom({ x: event.clientX - move.x, y: event.clientY - move.y });
      }}
      onPointerMove={drag}
      onPointerUp={() => setFrom(null)}
      onPointerCancel={() => setFrom(null)}
    />
  );
}

function Venue() {
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(true);
  const scene = scenes[at];
  return (
    <Slide id="d-alan" className="dd-venue">
      <header>
        <h2>alanda böyle görünürsün</h2>
      </header>
      <div>
        <Tabs label="Etkinlik alanı" items={scenes} at={at} onPick={setAt} />
        <p className="dd-say" aria-live="polite">
          {scene.text}
        </p>
      </div>
      <figure>
        <div className="dd-scene" key={at} data-on={on || undefined}>
          <img src={scene.photo} alt={`notwork gecesinden: ${scene.name}`} />
          <div className="dd-brand" aria-hidden={!on}>
            {at === 0 && (
              <>
                <Bottle x={44} y={35} width={9} />
                <Bottle x={54} y={36} width={9} />
                <Bottle x={3} y={36} width={9} />
              </>
            )}
            {at === 1 && (
              <p className="dd-card">
                Sabahını ne değiştirdi?
                <img src="/defined/logo.svg" alt="defined" />
              </p>
            )}
            {at === 2 && (
              <p className="dd-beam">
                <img src="/defined/logo.svg" alt="defined" />
                tanışmanın kahvesi
              </p>
            )}
            {at === 3 && (
              <p className="dd-badge">
                <img src="/defined/logo.svg" alt="defined" />
                <b>merhaba</b>
                notwork
              </p>
            )}
            {at === 4 && <Bottle x={62} y={82} width={25} />}
          </div>
        </div>
        <figcaption>
          <button type="button" aria-pressed={on} onClick={() => setOn(!on)}>
            {on ? "defined'sız gör" : "defined'ı yerleştir"}
          </button>
          <span>
            Örnek yerleşim.{on && (at === 0 || at === 4) ? " Şişeyi tut, istediğin yere taşı." : ""}
          </span>
        </figcaption>
      </figure>
    </Slide>
  );
}

const popups = [
  {
    name: "girişte",
    text: "Kodunu okutan herkes karşılama ekranında görür.",
    behind: "hoş geldin",
    title: "İlk kahven bizden",
    body: "Karşılama masasında defined'ı dene.",
    action: "Tadım kodumu aç",
    done: "Bu ekranı masada göster",
  },
  {
    name: "beklerken",
    text: "Match grup ararken gözler zaten ekranda.",
    behind: "grubun aranıyor",
    title: "Kolajen mi, kreatin mi?",
    body: "Seç, grubundakiler ne demiş gör.",
    action: "Kolajenli",
    done: "Cevabın grubuna gitti",
  },
  {
    name: "ertesi sabah",
    text: "Deneme paketi mutfakta, kod telefonda.",
    behind: "dün gece",
    title: "Günaydın",
    body: "Dün denediğin kahve için sana özel indirim.",
    action: "İndirimi al",
    done: "Kodun hazır",
  },
];
function InApp() {
  const [at, setAt] = useState(0);
  const [state, setState] = useState<"open" | "done" | "closed">("open");
  const popup = popups[at];
  return (
    <Slide id="d-uygulama" className="dd-app">
      <header>
        <h2>telefonda tam zamanında</h2>
        <p>
          defined, etkinlik uygulamamızda pop-up olarak açılır. Sohbeti bölmez, boş anı doldurur.
        </p>
      </header>
      <div>
        <Tabs
          label="Pop-up anı"
          items={popups}
          at={at}
          onPick={(index) => {
            setAt(index);
            setState("open");
          }}
        />
        <p className="dd-say" aria-live="polite">
          {popup.text}
        </p>
      </div>
      <div className="dd-phone">
        <div className="dd-screen">
          <b>notwork</b>
          <h3>{popup.behind}</h3>
          {state === "closed" ? (
            <button type="button" className="dd-again" onClick={() => setState("open")}>
              Pop-up'ı tekrar aç
            </button>
          ) : (
            <div className="dd-pop" key={at}>
              <button type="button" aria-label="Kapat" onClick={() => setState("closed")}>
                <X size={20} aria-hidden="true" />
              </button>
              <img src="/defined/sise.webp" alt="Cam şişede defined kahve" />
              <h4>{popup.title}</h4>
              <p>{popup.body}</p>
              <button type="button" disabled={state === "done"} onClick={() => setState("done")}>
                {state === "done" ? popup.done : popup.action}
              </button>
              <small>Reklam</small>
            </div>
          )}
        </div>
      </div>
    </Slide>
  );
}

const questions = [
  "“İlk yudumda aklına kim geldi?”",
  "“Yanındakine tek cümleyle anlat.”",
  "“Bunu hangi sabaha saklarsın?”",
];
function Sips() {
  const [playing, setPlaying] = useState<number | null>(null);
  return (
    <Slide id="d-video" className="dd-sips">
      <header>
        <h2>ilk yudum kamerada</h2>
        <p>
          Bir köşe, bir mikrofon, bir bardak kahve. Tadan kişi kendi sözüyle anlatır, izin
          verenlerin videosu ikimizin hesabında yayınlanır.
        </p>
      </header>
      <ul className="dd-ask">
        {questions.map((question) => (
          <li key={question}>{question}</li>
        ))}
      </ul>
      <div className="dd-clips">
        <ul>
          {[1, 3, 4].map((n) => {
            const file = `/interviews/21-agustos-roportaj-${n}`;
            return (
              <li key={n}>
                {playing === n ? (
                  <video
                    src={`${file}.mp4`}
                    poster={`${file}-poster.jpg`}
                    autoPlay
                    controls
                    playsInline
                  />
                ) : (
                  <button
                    type="button"
                    aria-label={`${n}. röportajı oynat`}
                    onClick={() => setPlaying(n)}
                  >
                    <img src={`${file}-poster.jpg`} alt="" loading="lazy" />
                    <span>İzle</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <p>Bunlar bizim gecelerimizden. Sıradaki seri defined'ın olsun.</p>
      </div>
    </Slide>
  );
}

const runs = [
  {
    name: "tanışma koşusu",
    text: "3 km, sohbet temposu. Kimse geride kalmaz, bitişte kahve hazır.",
    x: 60,
    y: 210,
  },
  {
    name: "yan yana",
    text: "Match iki kişiyi eşleştirir. Yol boyunca tek görevin yanındakini tanımak.",
    x: 235,
    y: 130,
  },
  {
    name: "dert koşusu",
    text: "Beş kişi, bir dert. Koşarken konuşulur, kahvede çözüm seçilir.",
    x: 410,
    y: 185,
  },
  {
    name: "rotayı sen seç",
    text: "Topluluk rotayı uygulamada oylar. Kazanan yerde buluşulur.",
    x: 590,
    y: 85,
  },
  {
    name: "bir kişi getir",
    text: "Herkes hiç koşmamış bir arkadaşıyla gelir. Çevre büyür.",
    x: 765,
    y: 140,
  },
  {
    name: "bitiş gecesi",
    text: "Son koşu, ardından sahne. Bu kez yarım kalan koşuları anlatıyoruz.",
    x: 940,
    y: 50,
  },
];
function RunClub() {
  const [at, setAt] = useState(0);
  return (
    <Slide id="d-kosu" className="dd-run">
      <header>
        <h2>istersen bir de run club</h2>
        <p>
          Ocak gecelerinden ayrı bir teklif: 3 ay, 6 buluşma, adı defined. Beğenirsen ayrıca
          planlarız.
        </p>
      </header>
      <div className="dd-route" role="group" aria-label="Altı buluşma">
        <svg viewBox="0 0 1000 260" preserveAspectRatio="none" aria-hidden="true">
          <path d="M60 210C120 210 170 130 235 130S340 185 410 185 520 85 590 85 700 140 765 140 870 50 940 50" />
        </svg>
        {runs.map((run, index) => (
          <button
            key={run.name}
            type="button"
            aria-label={`${index + 1}. buluşma: ${run.name}`}
            aria-pressed={at === index}
            style={{ left: `${run.x / 10}%`, top: `${run.y / 2.6}%` }}
            onClick={() => setAt(index)}
          >
            {index + 1}
          </button>
        ))}
      </div>
      <div className="dd-stop" key={at} aria-live="polite">
        <h3>{runs[at].name}</h3>
        <p>{runs[at].text}</p>
        <small>{Math.floor(at / 2) + 1}. ay</small>
      </div>
    </Slide>
  );
}

const price = 15000;
const lira = (value: number) => `${value.toLocaleString("tr-TR")}₺`;
const january = ["17-ocak-2027", "20-ocak-2027", "23-ocak-2027"].flatMap((id) =>
  siteEvents.filter((event) => event.id === id),
);
const day = new Intl.DateTimeFormat("tr", { day: "numeric", month: "long", timeZone: "UTC" });
const nightName = (event: (typeof january)[number]) =>
  `${day.format(new Date(event.dateIso.slice(0, 10)))} ${event.city}`;
const included = [
  ["uygulamada", "Etkinlik uygulamasında defined pop-up'ı"],
  ["sahnede", "Markanı sahneden salona anlatırız"],
  ["UGC video", "Katılımcılar dener, deneyimini kameraya anlatır"],
  ["alanda", "Tadım masası, duvar kartı ve yaka kartı"],
] as const;

function January({ picked, onPick }: { picked: string[]; onPick: (id: string) => void }) {
  return (
    <Slide id="d-ocak" className="dd-january">
      <header>
        <h2>ocakta her gece defined</h2>
        <p>Üç gecede de aynı yer senin. Geceye dokun, istediğini seç.</p>
      </header>
      <table>
        <thead>
          <tr>
            <td />
            {january.map((event) => (
              <th key={event.id} scope="col">
                <button
                  type="button"
                  aria-pressed={picked.includes(event.id)}
                  onClick={() => onPick(event.id)}
                >
                  <b>{nightName(event)}</b>
                  {event.title.replace("notwork ", "")}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {included.map(([name, text]) => (
            <tr key={name}>
              <th scope="row">
                <b>{name}</b>
                <span>{text}</span>
              </th>
              {january.map((event) => (
                <td key={event.id} data-off={!picked.includes(event.id) || undefined}>
                  <Check size={24} aria-label="Dahil" />
                </td>
              ))}
            </tr>
          ))}
          <tr className="dd-price">
            <th scope="row">
              <b>ocak fiyatı</b>
              <span>Etkinlik başına</span>
            </th>
            {january.map((event) => (
              <td key={event.id} data-off={!picked.includes(event.id) || undefined}>
                {lira(price)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="dd-total" aria-live="polite">
        <b>{lira(price * picked.length)}</b>
        {picked.length ? `${picked.length} gece için toplam` : "Bir gece seç"}
      </p>
      <p className="dd-after">
        Bu fiyat Ocak etkinlikleri için geçerli. Çekimler izinle yapılır. Kulis'te isimsiz yazanları
        ve salonu çekmeyiz, videolar tadım masasında kaydedilir.
      </p>
    </Slide>
  );
}

export function DefinedDeck() {
  const [picked, setPicked] = useState(() => january.map((event) => event.id));
  const names = january.filter((event) => picked.includes(event.id)).map(nightName);
  const message = `Merhaba, defined için hazırladığınız sayfaya baktık.${names.length ? ` İlgilendiğimiz geceler: ${names.join(", ")}.` : ""}`;
  return (
    <DeckShell
      slides={slides}
      header={
        <header className="dd-bar">
          <p className="dd-pair">
            <img src="/defined/logo.svg" alt="defined" />
            <span aria-hidden="true">×</span>
            <b>notwork</b>
          </p>
          <p>sana özel</p>
        </header>
      }
    >
      <Slide id="d-kapak" className="dd-open">
        <img src="/defined/sise.webp" alt="Cam şişede defined kahve" />
        <h1>tanışmanın kahvesi</h1>
        <p>
          Merhaba defined. Bu sayfayı sana özel hazırladık: Ocak gecelerimizde nerede duracağını,
          nasıl görüneceğini burada gör.
        </p>
        <a href="#d-fikir" className="dd-go">
          Başla <ArrowRight size={20} aria-hidden="true" />
        </a>
      </Slide>

      <Slide id="d-fikir" className="dd-idea">
        <div className="dd-half">
          <img
            src="/defined/koridor.jpg"
            alt="defined'ın Instagram karesi: elinde kahvesiyle tek başına yürüyen biri"
          />
          <div>
            <h2>bugün tek kişilik</h2>
            <p>defined'ın karelerinde kahve evde, yolda, kulaklığın yanında.</p>
          </div>
        </div>
        <div className="dd-half">
          <img src="/community/19.jpg" alt="notwork gecesinde sohbet eden katılımcılar" />
          <div>
            <h2>bizimle iki kişilik</h2>
            <p>Aynı kahveyi iki yabancının arasına koyuyoruz. Rutin, sohbete dönüşüyor.</p>
          </div>
        </div>
      </Slide>

      <Venue />
      <InApp />
      <Sips />

      <Slide id="d-duyuru" className="dd-reach">
        <header>
          <h2>salonu biz doldururuz</h2>
          <p>Etkinliği markana özel kurar, kendi topluluğumuza duyururuz.</p>
        </header>
        <dl>
          <div>
            <dd>{wrapped.visits}+</dd>
            <dt>katılım, 2026'da</dt>
          </div>
          <div>
            <dd>{wrappedNights.length}</dd>
            <dt>gece</dt>
          </div>
          <div>
            <dd>{wrapped.cities.length}</dd>
            <dt>şehir</dt>
          </div>
        </dl>
        <ul>
          <li>
            <h3>bizden</h3>
            <p>Etkinlik sayfası, uygulama duyurusu ve sosyal medya paylaşımları.</p>
          </li>
          <li>
            <h3>senden</h3>
            <p>
              Club defined VIP üyelerine özel etkinlik sözün var. Ocak geceleri bu sözün buluşma
              yeri olur.
            </p>
          </li>
        </ul>
      </Slide>

      <January
        picked={picked}
        onPick={(id) =>
          setPicked((list) =>
            list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
          )
        }
      />
      <RunClub />

      <Slide id="d-son" className="dd-end">
        <img src="/defined/paket.jpg" alt="defined kahve paketi ve cam şişe" />
        <h2>ilk kahveyi birlikte içelim</h2>
        <p>
          {names.length
            ? `Seçtiğin geceler: ${names.join(", ")}. Toplam ${lira(price * picked.length)}.`
            : "Hangi geceden başlayacağımızı birlikte seçelim."}
        </p>
        <a
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="dd-go"
        >
          WhatsApp'tan yaz <ArrowRight size={20} aria-hidden="true" />
        </a>
      </Slide>
    </DeckShell>
  );
}
