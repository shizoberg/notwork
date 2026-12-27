import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Plus } from "lucide-react";
import { useState } from "react";
import { HomeAgenda } from "@/components/HomeAgenda";
import { HeroVideo, RevealText, RotatingWords, type RotatingWord } from "@/components/HomeMotion";
import { InterviewReels } from "@/components/InterviewReels";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { photoSizes } from "@/lib/photo";
import { splitSiteEvents } from "@/lib/site-events";

const faq = [
  {
    q: "notwork tam olarak ne?",
    a: "notwork, Türkiye ve Almanya’da buluşmalar düzenler. Etkinliklerde gerçek deneyimleri ve onlardan öğrendiklerimizi paylaşır, yeni insanlarla tanışırız.",
  },
  {
    q: "Sahnede kimler var?",
    a: "Her notwork sahne gecesinde 3 başarısızlık hikayesi dinliyoruz. Her konuşmacı 10 dakikada bir deneyimini, çıkardığı dersi ve dönüşümünü sunumla anlatıyor.",
  },
  {
    q: "Konu akışı nasıl seçiliyor?",
    a: "Üç kol üzerinden ilerliyoruz: kariyer, ilişki ve macera. Her eventte bu üç perspektiften farklı hayatlar dinliyoruz.",
  },
  {
    q: "Networking ne zaman?",
    a: "Sunumlar bittikten sonra. Öncesinde ısınmak için mikrofonu seyirciye uzatıp interaktif bir oyun oynuyoruz.",
  },
  {
    q: "Ben de sahneye çıkabilir miyim?",
    a: "Evet. Sahneye çık sayfasından hikayeni gönder, sana WhatsApp'tan dönelim.",
  },
];

export function HomeLanding() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteNav />
      <main className="flex-1 regional-home-content home">
        <Hero />
        <Experience />
        <InterviewReels />
        <Faq />
      </main>
      <SiteFooter />
    </div>
  );
}

const heroWords: RotatingWord[] = [
  { text: "networking club", effect: "type" },
  { text: "kreatif eventler", effect: "brush" },
  { text: "topluluk", effect: "rise" },
  { text: "notworking club", effect: "type" },
  { text: "başarısızlık hikayeleri", effect: "brush" },
];

const band = [
  { word: "başarısızlık hikayeleri", photo: 24 },
  { word: "networking", photo: 3 },
  { word: "kreatif", photo: 9 },
  { word: "sahne", photo: 26 },
];

function Hero() {
  return (
    <section className="hh">
      <HeroVideo />
      <div className="hh-copy">
        <h1 aria-label={`notwork, ${heroWords[0].text}`}>
          <span className="hh-brand" aria-hidden="true">
            {[..."notwork"].map((letter, index) => (
              <span key={index} style={{ animationDelay: `${index * 55}ms` }}>
                {letter}
              </span>
            ))}
          </span>{" "}
          <RotatingWords words={heroWords} />
        </h1>
      </div>
      <div className="hh-agenda" aria-label="Sonraki etkinlikler">
        <HomeAgenda language="tr" initialCity={null} />
      </div>
      <div className="hh-band" aria-hidden="true">
        <div>
          {[0, 1].map((copy) => (
            <span key={copy}>
              {band.map((item) => (
                <span key={item.word}>
                  {item.word}
                  <img src={`/community/${item.photo}.jpg`} {...photoSizes(`/community/${item.photo}.jpg`, "(min-width: 768px) 400px, 90vw")} alt="" loading="lazy" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

const formats = [
  {
    name: "sahne",
    emoji: "🎤",
    event: "notwork sahne",
    items: [
      {
        photo: 24,
        title: "Başarısızlık hikayeleri",
        text: "Neyin neden olmadığını ilk ağızdan dinle.",
      },
      { photo: 21, title: "İşe yarayan dersler", text: "Kendi yoluna bir şey alıp çık." },
      { photo: 26, title: "Seyirci de oyunda", text: "Telefonundan cevap ver, ekranda gör." },
      { photo: 3, title: "Sonra tanışma", text: "Sunumlar bitince uygulama seni eşleştirir." },
    ],
  },
  {
    name: "fast",
    emoji: "⚡️",
    event: "notwork fast",
    items: [
      {
        photo: 2,
        title: "Beşer kişilik masalar",
        text: "Derdini anlat, masadakiler çözüm arasın.",
      },
      { photo: 20, title: "Yeni bağlantılar", text: "Gece bitince de konuşacağın insanlar bul." },
      { photo: 9, title: "Doğru eşleşme", text: "Uygulama sana uygun kişiyi gösterir." },
      { photo: 19, title: "Müzik ve sohbet", text: "Kartvizit yok, rahat bir ortam var." },
    ],
  },
  {
    name: "kulis",
    emoji: "🎭",
    event: "notwork kulis",
    items: [
      { photo: 5, title: "İsimsiz yaz", text: "İşte yaşadığın mobbingi telefonundan gönder." },
      { photo: 22, title: "Sahnede okunsun", text: "Yazın ekrana gelir, adın gelmez." },
      { photo: 7, title: "Salon cevap versin", text: "Aynısını yaşayanlar ne yaptığını anlatır." },
      { photo: 23, title: "Uzman yorumu", text: "Psikolog veya avukat ikinci yorumu yapar." },
    ],
  },
];
const nightDate = new Intl.DateTimeFormat("tr", { day: "numeric", month: "long", timeZone: "UTC" });

function Experience() {
  const [active, setActive] = useState(0);
  const format = formats[active];
  const next = splitSiteEvents().upcoming.find(
    (event) => event.title === format.event && event.href,
  );
  return (
    <section id="nedir" className="xp" data-night={format.name}>
      <div className="ev-in">
        <div className="xp-head">
          <h2>
            <RevealText text="seni ne bekliyor?" effect="rise" />
          </h2>
          <div className="xp-tabs" role="group" aria-label="Gece türü">
            {formats.map((item, index) => (
              <button
                key={item.name}
                type="button"
                aria-pressed={active === index}
                onClick={() => setActive(index)}
              >
                <span className="emoji" aria-hidden="true">
                  {item.emoji}
                </span>
                {item.name}
              </button>
            ))}
          </div>
          <Link
            to={next?.href ?? (format.name === "fast" ? "/fast" : "/etkinlikler")}
            className="xp-next"
          >
            {next
              ? `${nightDate.format(new Date(next.dateIso))}, ${next.city}`
              : format.name === "fast"
                ? "Fast nasıl geçiyor?"
                : "Etkinlikleri gör"}
            <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
        </div>
        <ul key={format.name} className="xp-cards" tabIndex={0} aria-label={format.name}>
          {format.items.map((item) => (
            <li key={item.title}>
              <img src={`/community/${item.photo}.jpg`} {...photoSizes(`/community/${item.photo}.jpg`, "(min-width: 768px) 400px, 90vw")} alt="" loading="lazy" />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="fq">
      <div className="ev-in">
        <h2>
          <RevealText text="aklında ne var?" effect="rise" />
        </h2>
        <div>
          {faq.map((item) => (
            <details key={item.q} name="faq">
              <summary>
                {item.q}
                <Plus size={24} aria-hidden="true" />
              </summary>
              <div>
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
