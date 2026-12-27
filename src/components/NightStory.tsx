import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { kulisDemo, NightDemo, sahneDemo, type EventNightDemo } from "@/components/EventNight";
import "./NightStory.css";

type Message = { label: string; text: string; send: string };
type Scene = {
  title: string;
  text: string;
  /** What the big screen shows. */
  screen: ReactNode;
  /** Set when the guest is typing: their phone comes up in front of the stage. */
  phone?: Message;
  /** Which seats the light falls on; everyone when left out. */
  lit?: number[];
  /** Everyone changes seats. */
  swap?: boolean;
};
type Story = {
  night: "kulis" | "sahne" | "fast";
  seats: { image: string; name?: string }[];
  scenes: Scene[];
  demo?: EventNightDemo;
};

const Quote = ({ from, children }: { from: string; children: ReactNode }) => (
  <p>
    <b>{from}</b>
    {children}
  </p>
);

const mobbing =
  "Toplantılarda sözüm sürekli kesiliyordu. Bir hafta sonra fikrimi başkası sunuyordu.";
const reply = "Aynısını yaşadım. Fikrimi önce yazılı paylaşmaya başladım.";
const question = "Bırakman gerektiğini ne zaman anladın?";
const problem = "İlk müşterimi nasıl bulurum?";

export const kulisStory: Story = {
  night: "kulis",
  seats: [
    { image: "konuk", name: "Konuk uzman" },
    { image: "irem", name: "İrem" },
  ],
  demo: kulisDemo,
  scenes: [
    {
      title: "yaşadığını isimsiz yaz",
      text: "Salondaki yerinden, telefonunla yaz. Adın görünmez, önce ekibimiz okur.",
      screen: <strong>yaşadığını isimsiz yaz</strong>,
      phone: { label: "İsimsiz", text: mobbing, send: "Gönder" },
    },
    {
      title: "İrem sahnede okur",
      text: "Onaylanan hikaye ekrana düşer. İrem okur, sahnede birlikte konuşuruz.",
      screen: <Quote from="İsimsiz">{mobbing}</Quote>,
      lit: [1],
    },
    {
      title: "uzman yorumlar",
      text: "Gecenin konuğu bir psikolog veya avukat. Aynı hikayeyi kendi alanından değerlendirir.",
      screen: (
        <Quote from="Uzman">
          Sürekli susturulmak insana kendinden şüphe ettirir. Sorun sende değil.
        </Quote>
      ),
      lit: [0],
    },
    {
      title: "sen de mesaj at",
      text: "Mikrofon almana gerek yok. Benzerini yaşadıysan oturduğun yerden yaz.",
      screen: <strong>sen ne yaşadın?</strong>,
      phone: { label: "Mesajın", text: reply, send: "Gönder" },
    },
    {
      title: "mesajın sahnede",
      text: "Gönderince ekrana düşer, İrem okur. Sohbet salondan gelenlerle büyür.",
      screen: <Quote from="Salondan">{reply}</Quote>,
      lit: [1],
    },
    {
      title: "biraz da gülelim",
      text: "İkinci yarıda konuğumuza çoktan seçmeli, komik sorular soruyoruz.",
      screen: (
        <>
          <p>Patron “biz bir aileyiz” dedi. Ne demek istedi?</p>
          <ul>
            <li>Zam yok</li>
            <li>Hafta sonu iş var</li>
            <li data-right="">Hepsi</li>
          </ul>
        </>
      ),
      lit: [0],
    },
    {
      title: "sahne biter, sohbet sürer",
      text: "Molada yeni hikayeler yazılır. Sahneden sonra Match seni grubunla eşleştirir.",
      screen: <strong>şimdi tanışma sırası</strong>,
    },
  ],
};

export const sahneStory: Story = {
  night: "sahne",
  seats: [{ image: "anlatan-1" }, { image: "anlatan-2" }, { image: "anlatan-3" }],
  demo: sahneDemo,
  scenes: [
    {
      title: "sahnede 3 hikaye",
      text: "Üç kişi sahneye çıkar, başarısızlık hikayesini kendi ağzından anlatır.",
      screen: <strong>olmayan işler sahnede</strong>,
    },
    {
      title: "ilk hikaye başlar",
      text: "Slayt yok, başarı listesi yok. Ne olmadığını ve ne hissettirdiğini dinlersin.",
      screen: (
        <Quote from="Sahneden">
          İlk girişimim sekiz ayda battı. En zoru bunu ekibe söylemekti.
        </Quote>
      ),
      lit: [1],
    },
    {
      title: "aklına takılanı yaz",
      text: "Sorunu oturduğun yerden, telefonunla gönder.",
      screen: <strong>soru sırası sende</strong>,
      phone: { label: "Sorun", text: question, send: "Gönder" },
    },
    {
      title: "sorun ekrana düşer",
      text: "Sahnedeki kişi sorunu görür, cevabı bütün salon duyar.",
      screen: <Quote from="Salondan">{question}</Quote>,
      lit: [1],
    },
    {
      title: "Match grubunu bulur",
      text: "Ne aradığını yaz. Match seni o akşam gelenlerle eşleştirsin.",
      screen: <strong>şimdi tanışma sırası</strong>,
      phone: { label: "Ne arıyorsun?", text: "Birlikte iş kuracak bir yazılımcı", send: "Eşleş" },
    },
    {
      title: "sohbet hazır",
      text: "Seni en çok etkileyen hikayeyle konuşmaya başlarsınız.",
      screen: <strong>seni hangi hikaye etkiledi?</strong>,
    },
  ],
};

export const fastStory: Story = {
  night: "fast",
  seats: [{ image: "masa-1" }, { image: "anlatan-2" }, { image: "masa-4" }, { image: "anlatan-3" }],
  scenes: [
    {
      title: "derdini yaz",
      text: "İşinde seni düşündüren neyse telefonuna yaz, masana gönder.",
      screen: <strong>derdin ne?</strong>,
      phone: { label: "Derdin", text: problem, send: "Gönder" },
    },
    {
      title: "masan seni bekliyor",
      text: "Beş kişilik bir masaya oturursun. Herkes derdini görür.",
      screen: <Quote from="Senin derdin">{problem}</Quote>,
    },
    {
      title: "dört kişi çözüm arar",
      text: "Yazılımcı da var, tasarımcı da. Herkes kendi deneyiminden bir fikir verir.",
      screen: <Quote from="Masadan">Eski iş arkadaşlarına yaz. Benim ilk işim oradan geldi.</Quote>,
      lit: [2],
    },
    {
      title: "en iyi fikri seçin",
      text: "Çözümler oylanır, aklında bir sonraki adımla kalkarsın.",
      screen: (
        <>
          <p>Hangi fikir işe yarar?</p>
          <ul>
            <li>Reklam ver</li>
            <li data-right="">Eski ekibine yaz</li>
            <li>Fuara git</li>
          </ul>
        </>
      ),
    },
    {
      title: "yeni tur, yeni masa",
      text: "Her turda grup değişir. Bir gecede çok daha fazla kişiyle tanışırsın.",
      screen: <strong>masalar değişiyor</strong>,
      swap: true,
    },
    {
      title: "gerisi müzik ve sohbet",
      text: "DJ çalar, kartvizit gerekmez. Beğendiğin sohbete geri dönersin.",
      screen: <strong>kartvizit yok, sohbet var</strong>,
    },
  ],
};

/** The guest's own phone: the message types itself when its scene opens. */
function Phone({ on, message }: { on: boolean; message: Message }) {
  const full = message.text.length;
  const [length, setLength] = useState(full);
  useEffect(() => {
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLength(0);
    const timer = window.setInterval(
      () =>
        setLength((now) => {
          if (now >= full) window.clearInterval(timer);
          return now + 1;
        }),
      38,
    );
    return () => {
      window.clearInterval(timer);
      setLength(full);
    };
  }, [on, full]);
  return (
    <div className="kt-phone" data-on={on || undefined}>
      <img src="/gece/telefon.svg" alt="" />
      <div>
        <b>{message.label}</b>
        <p>{message.text.slice(0, length)}</p>
        <span data-ready={length >= full || undefined}>{message.send}</span>
      </div>
    </div>
  );
}

/** Near the top of a ticket page: takes the visitor down to the story. */
export function StoryLink() {
  return (
    <a className="kt-link" href="#deneyim">
      <span>
        Bu etkinlikte ne deneyimleyeceksin?
        <small>Geceyi seyircinin gözünden gör</small>
      </span>
      <ArrowDown size={22} aria-hidden="true" />
    </a>
  );
}

/** One night on one stage, seen from the audience, that changes as the visitor scrolls. */
export function NightStory({ night, seats, scenes, demo }: Story) {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    // Phones show the stage on top, so a part counts once it has risen into the space below it.
    const wide = window.matchMedia("(min-width: 900px)");
    let observer: IntersectionObserver | undefined;
    const watch = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              setAt(Number((entry.target as HTMLElement).dataset.step));
              setSeen(true);
            }
        },
        { rootMargin: wide.matches ? "-50% 0px -50% 0px" : "-76% 0px -24% 0px" },
      );
      for (const item of list.current?.children ?? []) observer.observe(item);
    };
    watch();
    wide.addEventListener("change", watch);
    return () => {
      observer?.disconnect();
      wide.removeEventListener("change", watch);
    };
  }, []);

  const scene = scenes[at];
  return (
    <section className="kt" id="deneyim" data-night={night}>
      <div className="ev-in">
        <h2>ne deneyimleyeceksin?</h2>
        <div className="kt-grid">
          <div
            className="kt-stage"
            aria-hidden="true"
            data-phone={!!scene.phone || undefined}
            data-sent={!!scenes[at - 1]?.phone || undefined}
          >
            {night === "fast" && <img className="kt-lights" src="/gece/isiklar.svg" alt="" />}
            <div className="kt-screen">
              <div key={at}>{scene.screen}</div>
            </div>
            <i className="kt-floor" />
            {seats.map(({ image, name }, index) => {
              const seat = scene.swap ? (index + 2) % seats.length : index;
              return (
                <figure
                  key={image}
                  style={{ left: `${((seat + 0.5) / seats.length) * 100}%` }}
                  data-lit={scene.lit?.includes(index) || undefined}
                  data-dim={(scene.lit && !scene.lit.includes(index)) || undefined}
                >
                  <img src={`/gece/${image}.webp`} alt="" loading="lazy" />
                  {name && <figcaption>{name}</figcaption>}
                </figure>
              );
            })}
            {night === "fast" ? (
              <img className="kt-table" src="/gece/masa.svg" alt="" />
            ) : (
              <img className="kt-crowd" src="/gece/salon.svg" alt="" />
            )}
            {scenes.map(
              ({ phone, title }, index) =>
                phone && <Phone key={title} message={phone} on={seen && index === at} />,
            )}
          </div>
          <ol ref={list}>
            {scenes.map(({ title, text }, index) => (
              <li key={title} data-step={index} data-on={index === at || undefined}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
        {demo && (
          <div className="kt-try">
            <div>
              <h2>sen de dene</h2>
              <p>
                {night === "kulis"
                  ? "Bir örnek gönder, sahnede nasıl karşılandığını gör."
                  : "Hikayeyi oku, sorunu sor."}
              </p>
            </div>
            <NightDemo {...demo} />
          </div>
        )}
        {!demo && <p className="kt-note">Yazılanlar örnek.</p>}
      </div>
    </section>
  );
}
