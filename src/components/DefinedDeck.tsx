import { Link } from "@tanstack/react-router";
import { ArrowRight, X } from "lucide-react";
import { useState } from "react";
import { DeckShell, Slide } from "@/components/DeckShell";
import { wrapped, wrappedNights } from "@/lib/wrapped-2026";
import "./DefinedDeck.css";

const slides = [
  ["d-kapak", "defined"],
  ["d-fikir", "fikir"],
  ["d-gece", "gecede"],
  ["d-uygulama", "uygulamada"],
  ["d-video", "ilk yudum"],
  ["d-kosu", "run club"],
  ["d-duyuru", "duyuru"],
  ["d-anlasma", "anlaşma"],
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

const moments = [
  {
    name: "kapı",
    photo: "/community/2.jpg",
    text: "Karşılama masasında küçük bir tadım. Gelen kişinin elinde kahvesi, ağzında ilk cümlesi olur.",
  },
  {
    name: "masa",
    photo: "/community/17.jpg",
    text: "Masadaki kartta defined'ın sorusu: “Sabahını ne değiştirdi?” Sohbet oradan başlar.",
  },
  {
    name: "sahne",
    photo: "/community/4.jpg",
    text: "Kahve molası defined adıyla verilir. Kısa bir anons, uzun bir reklam değil.",
  },
  {
    name: "çıkış",
    photo: "/community/12.jpg",
    text: "Deneme paketi eve gider. Gece tanıştığı kahveyi ertesi sabah kendi mutfağında yapar.",
  },
];
function Night() {
  const [at, setAt] = useState(0);
  return (
    <Slide id="d-gece" className="dd-night">
      <header>
        <h2>gecenin dört anında</h2>
      </header>
      <div>
        <Tabs label="Gecenin anları" items={moments} at={at} onPick={setAt} />
        <p className="dd-say" aria-live="polite">
          {moments[at].text}
        </p>
      </div>
      <figure key={at}>
        <img src={moments[at].photo} alt="" />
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
              <img src="/defined/sise.jpg" alt="Cam şişede defined kahve" />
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
        <h2>defined run club</h2>
        <p>Markana özel seri: 3 ay, 6 buluşma. Koşu bahane, bitişteki kahve sohbeti asıl mesele.</p>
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

const deals = [
  {
    name: "tek gece",
    text: "Denemek için. Bir notwork gecesinde defined masası.",
    us: ["Karşılama masası ve anons", "Uygulamada bir pop-up", "İlk yudum köşesi ve çekim"],
    you: ["Tadım kahvesi ve bardaklar", "Eve giden deneme paketi", "Geceye özel indirim kodu"],
  },
  {
    name: "üç gece",
    text: "Alışkanlık için. Aynı kahve, üç farklı konsept.",
    us: [
      "Tek gecedeki her şey, üç kez",
      "Her geceye ayrı pop-up ve soru",
      "Üç gecelik video serisi",
    ],
    you: ["Üç gecelik tadım ürünü", "Eve giden deneme paketleri", "Gece gece ölçülen kodlar"],
  },
  {
    name: "run club",
    text: "Sahiplenmek için. 3 ay, 6 buluşma, adı senin.",
    us: ["Kurgu, rota ve ekip", "Kayıt, eşleşme ve duyuru", "Altı buluşmanın çekimi"],
    you: [
      "Seriye isim ve ürün desteği",
      "Koşu sonrası kahve masası",
      "Club defined üyelerine davet",
    ],
  },
];
function Deal() {
  const [at, setAt] = useState(2);
  const deal = deals[at];
  return (
    <Slide id="d-anlasma" className="dd-deal">
      <header>
        <h2>üç başlangıç yolu</h2>
        <Tabs label="Ortaklık seçenekleri" items={deals} at={at} onPick={setAt} />
        <p aria-live="polite">{deal.text}</p>
      </header>
      <div className="dd-split" key={at}>
        <section>
          <h3>notwork</h3>
          <ul>
            {deal.us.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3>
            <img src="/defined/logo.svg" alt="defined" />
          </h3>
          <ul>
            {deal.you.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      </div>
      <p className="dd-after">
        Sonunda elinde: tadım sayısı, pop-up ve kod sonuçları, onaylı videolar. Bütçeyi şehre ve
        kişi sayısına göre birlikte belirleriz.
      </p>
    </Slide>
  );
}

export function DefinedDeck() {
  return (
    <DeckShell slides={slides}>
      <Slide id="d-kapak" className="dd-open">
        <img className="dd-pack" src="/defined/paket.jpg" alt="defined kahve paketi ve cam şişe" />
        <p className="dd-pair">
          <img src="/defined/logo.svg" alt="defined" />
          <span aria-hidden="true">×</span>
          <b>notwork</b>
        </p>
        <h1>tanışmanın kahvesi</h1>
        <p>defined'ı insanların tanıştığı, denediği ve anlattığı yere koyuyoruz.</p>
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

      <Night />
      <InApp />
      <Sips />
      <RunClub />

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
              Club defined VIP üyelerine özel etkinlik sözün var. Run club bu sözün buluşma yeri
              olur.
            </p>
          </li>
        </ul>
      </Slide>

      <Deal />

      <Slide id="d-son" className="dd-end">
        <img src="/defined/sise.jpg" alt="" />
        <h2>ilk kahveyi birlikte içelim</h2>
        <p>Bir geceyle deneyelim. Sevilirse run club'ı birlikte kuralım.</p>
        <Link to="/sponsor" hash="gorusme" className="dd-go">
          Görüşme ayarla <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </Slide>
    </DeckShell>
  );
}
