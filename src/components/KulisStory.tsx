import { useEffect, useRef, useState, type ReactNode } from "react";
import { kulisDemo, NightDemo } from "@/components/EventNight";
import "./KulisStory.css";

type Seat = "konuk" | "irem";
const seats: { id: Seat; name: string }[] = [
  { id: "konuk", name: "Konuk uzman" },
  { id: "irem", name: "İrem" },
];

const story = "Toplantılarda sözüm sürekli kesiliyordu. Bir hafta sonra fikrimi başkası sunuyordu.";

/** The guest's own phone: the story types itself once the stage is in view. */
function Phone({ typing }: { typing: boolean }) {
  const [length, setLength] = useState(story.length);
  useEffect(() => {
    if (!typing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLength(0);
    const timer = window.setInterval(
      () =>
        setLength((now) => {
          if (now >= story.length) window.clearInterval(timer);
          return now + 1;
        }),
      38,
    );
    return () => {
      window.clearInterval(timer);
      setLength(story.length);
    };
  }, [typing]);
  return (
    <div className="kt-phone">
      <img src="/kulis/telefon.svg" alt="" />
      <div>
        <b>İsimsiz</b>
        <p>{story.slice(0, length)}</p>
        <span data-ready={length >= story.length || undefined}>Gönder</span>
      </div>
    </div>
  );
}

type Scene = {
  title: string;
  text: string;
  screen: ReactNode;
  /** Who the light falls on; everyone when left out. */
  lit?: Seat[];
};

const scenes: Scene[] = [
  {
    title: "yaşadığını isimsiz yaz",
    text: "Salondaki yerinden, telefonunla yaz. Adın görünmez, önce ekibimiz okur.",
    screen: <strong>yaşadığını isimsiz yaz</strong>,
  },
  {
    title: "İrem sahnede okur",
    text: "Onaylanan hikaye ekrana düşer. İrem okur, sahnede birlikte konuşuruz.",
    screen: (
      <p>
        <b>İsimsiz</b>
        {story}
      </p>
    ),
    lit: ["irem"],
  },
  {
    title: "uzman yorumlar",
    text: "Gecenin konuğu bir psikolog veya avukat. Aynı hikayeyi kendi alanından değerlendirir.",
    screen: (
      <p>
        <b>Uzman</b>
        Sürekli susturulmak insana kendinden şüphe ettirir. Sorun sende değil.
      </p>
    ),
    lit: ["konuk"],
  },
  {
    title: "mikrofon salona geçer",
    text: "İstersen soru sor, istersen yorumunu söyle. Sadece dinlemek de olur.",
    screen: (
      <p>
        <b>Salondan</b>
        Aynısını yaşadım. Fikrimi önce yazılı paylaşmaya başladım.
      </p>
    ),
    lit: [],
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
    lit: ["konuk"],
  },
  {
    title: "sahne biter, sohbet sürer",
    text: "Molada yeni hikayeler yazılır. Sahneden sonra Match seni grubunla eşleştirir.",
    screen: <strong>şimdi tanışma sırası</strong>,
  },
];

/** The kulis night on one stage that changes as the visitor scrolls through its parts. */
export function KulisStory() {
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
    <section className="kt">
      <div className="ev-in">
        <h2>o akşam ne olacak?</h2>
        <div className="kt-grid">
          <div className="kt-stage" aria-hidden="true" data-step={at}>
            <div className="kt-screen">
              <div key={at}>{scene.screen}</div>
            </div>
            <i className="kt-floor" />
            {seats.map(({ id, name }) => (
              <figure
                key={id}
                className={`kt-${id}`}
                data-lit={scene.lit?.includes(id) || undefined}
                data-dim={(scene.lit && !scene.lit.includes(id)) || undefined}
              >
                <img src={`/kulis/${id}.webp`} alt="" loading="lazy" />
                <figcaption>{name}</figcaption>
              </figure>
            ))}
            <img className="kt-crowd" src="/kulis/salon.svg" alt="" />
            <img className="kt-mic" src="/kulis/mikrofon.svg" alt="" />
            <Phone typing={seen && at === 0} />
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
        <div className="kt-try">
          <div>
            <h2>sen de dene</h2>
            <p>Bir örnek gönder, sahnede nasıl karşılandığını gör.</p>
          </div>
          <NightDemo {...kulisDemo} />
        </div>
      </div>
    </section>
  );
}
