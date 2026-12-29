import { ArrowDown, Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { kulisDemo, NightDemo, sahneDemo, type EventNightDemo } from "@/components/EventNight";
import { VideoPopup } from "@/components/InterviewReels";
import { workOf } from "@/lib/network-finder";
import { listPeople } from "@/lib/networking-api";
import { photoSizes } from "@/lib/photo";
import { sahneVideo } from "@/lib/sahne-video";
import "./NightStory.css";

type AppView = "flow" | "people" | "match";
type Message = { label: string; text: string; send: string };
type Scene = {
  title: string;
  text: string;
  /** What the big screen shows. */
  screen: ReactNode;
  /** Set when the guest is typing: their phone comes up in front of the stage. */
  phone?: Message | AppView;
  /** The microphone comes up from the audience. */
  mic?: boolean;
  /** Which seats the light falls on; everyone when left out. */
  lit?: number[];
  /** Everyone changes seats. */
  swap?: boolean;
};
type Story = {
  /** The headings of the section, when the night words them its own way. */
  title?: string;
  tryTitle?: string;
  /** Under the "try it" heading, one paragraph each. */
  tryText?: string[];
  seats: { image: string; name?: string }[];
  scenes: Scene[];
  demo?: EventNightDemo;
  /** Closes the section with a card that opens this video. */
  video?: { src: string; poster: string };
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
const problem = "İlk müşterimi nasıl bulurum?";

const kulisStory: Story = {
  title: "Ne deneyimleyeceksin?",
  tryTitle: "Sen de dene",
  tryText: [
    "Hikayeni gönder. Sahnede paylaşalım.",
    "Sorunlarımızı konuşalım, çözümlerimizi paylaşalım.",
  ],
  seats: [
    { image: "konuk", name: "Konuk uzman" },
    { image: "irem", name: "Sunucu" },
  ],
  demo: kulisDemo,
  scenes: [
    {
      title: "kimliğin %100 güvende",
      text: "Salondaki yerinden, telefonunla yazarsın. Adın görünmez, önce ekibimiz okur.",
      screen: <strong>yaşadığını isimsiz yaz</strong>,
      phone: { label: "İsimsiz", text: mobbing, send: "Gönder" },
    },
    {
      title: "bir hikaye sahneye çıkar",
      text: "Ekranda isimsiz bir hikaye belirir. Kimin yazdığını kimse bilmez, hep birlikte konuşuruz.",
      screen: <Quote from="İsimsiz">{mobbing}</Quote>,
      lit: [1],
    },
    {
      title: "Uzman yorumlar",
      text: "Gecenin uzman konuğuyla sorunlarını konuşur, çözümlerini paylaşırız.",
      screen: (
        <Quote from="Uzman">
          Sürekli susturulmak insana kendinden şüphe ettirir. Sorun sende değil.
        </Quote>
      ),
      lit: [0],
    },
    {
      title: "sen de hikayeni yaz.",
      text: "Mikrofon almana gerek yok. İş hayatının karanlık yüzüyle tanıştıysan oturduğun yerden isimsiz paylaş.",
      screen: <strong>sen ne yaşadın?</strong>,
      phone: { label: "Mesajın", text: reply, send: "Gönder" },
    },
    {
      title: "hikayen sahnede",
      text: "Yazdıkların ekranda belirir, salon sana katılır. Yalnız olmadığını görürsün, ortak travmalarımızı birbirimize anlatırız.",
      screen: <Quote from="Salondan">{reply}</Quote>,
      lit: [1],
    },
    {
      title: "ortak travmalar, ibretlik olaylar",
      text: "İkinci yarıda çoktan seçmeli sorularımızla iş hayatını tiye alıyoruz.",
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

const sahneStory: Story = {
  seats: [{ image: "anlatan-1" }, { image: "anlatan-2" }, { image: "anlatan-3" }],
  demo: sahneDemo,
  video: sahneVideo,
  scenes: [
    {
      title: "başarısız kariyer hikayeleri",
      text: "Batan işler, yarım kalan maceralar, yanlış kararlar. Üç kişi sahnede kendi ağzından anlatır.",
      screen: <strong>başarısız kariyer hikayeleri</strong>,
    },
    {
      title: "yapamadıklarımızı konuşuruz",
      text: "Hayatta olmayanı saklamadan, rahatça anlatırız. Burada kimse başarı satmaz.",
      screen: (
        <Quote from="Sahneden">
          Dünyayı gezecektim. Üç yıl boyunca istifa mektubumu bile yazamadım.
        </Quote>
      ),
      lit: [1],
    },
    {
      title: "mikrofonu sana da uzatırız",
      text: "İstersen kendi hikayeni anlat, istersen soru sor. Sadece dinlemek de olur.",
      screen: <strong>senin hikayen ne?</strong>,
      mic: true,
      lit: [],
    },
    {
      title: "akış telefonunda",
      text: "Sırada ne var, uygulamadan görürsün. Hikayeler bitince tanışma başlar.",
      screen: <strong>şimdi tanışma sırası</strong>,
      phone: "flow",
    },
    {
      title: "kayıtlı kişileri gör",
      text: "notwork'e kayıtlı kişiler Match'te karşına çıkar. Kimi aradığını seç.",
      screen: <strong>şimdi tanışma sırası</strong>,
      phone: "people",
    },
    {
      title: "Match sizi eşleştirir",
      text: "Kartlar açılır, ilk soru hazır gelir. Yanına gidip konuşmaya başlarsın.",
      screen: <strong>şimdi tanışma sırası</strong>,
      phone: "match",
    },
    {
      title: "sohbet başlar",
      text: "Seni en çok etkileyen hikayeden konuşursunuz. Gerisi kendiliğinden gelir.",
      screen: <strong>seni hangi hikaye etkiledi?</strong>,
    },
  ],
};

const fastStory: Story = {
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

/** A message that types itself when its scene opens. */
function Typing({ on, message }: { on: boolean; message: Message }) {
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
    <div className="kt-msg">
      <b>{message.label}</b>
      <p>{message.text.slice(0, length)}</p>
      <span data-ready={length >= full || undefined}>{message.send}</span>
    </div>
  );
}

type Person = { name: string; work: string; photo?: string };
/** Shown until the registered people have loaded; roles only, no made-up names. */
const roles: Person[] = [
  { name: "Tasarımcı", work: "notwork üyesi" },
  { name: "Yazılımcı", work: "notwork üyesi" },
  { name: "Girişimci", work: "notwork üyesi" },
];

function PersonFace({ person }: { person: Person }) {
  const [broken, setBroken] = useState(false);
  return person.photo && !broken ? (
    <img src={person.photo} alt="" onError={() => setBroken(true)} />
  ) : (
    <i>{person.name[0].toLocaleLowerCase("tr")}</i>
  );
}

/** The notwork app on the guest's phone: tonight's flow, registered people, the match. */
function AppScreen({ view, people }: { view: AppView; people: Person[] }) {
  if (view === "flow")
    return (
      <div className="kt-app">
        <h4>bu gece</h4>
        <ul>
          <li data-done="">3 hikaye</li>
          <li data-done="">Mikrofon sende</li>
          <li data-now="">Match ile tanış</li>
        </ul>
        <strong>Match&apos;i aç</strong>
      </div>
    );
  if (view === "people")
    return (
      <div className="kt-app">
        <h4>Match</h4>
        <ul className="kt-people">
          {people.map((person, index) => (
            <li key={index}>
              <PersonFace key={person.photo} person={person} />
              <span>
                <b>{person.name}</b>
                {person.work}
              </span>
            </li>
          ))}
        </ul>
        <strong>Eşleş</strong>
      </div>
    );
  return (
    <div className="kt-app kt-matched">
      <div>
        <i>sen</i>
        <PersonFace key={people[0].photo} person={people[0]} />
      </div>
      <h4>eşleştiniz!</h4>
      <p>
        <b>{people[0].name}</b>
        {people[0].work}
      </p>
      <p>Yarım bıraktığın ne vardı?</p>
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

const stories = { kulis: kulisStory, sahne: sahneStory, fast: fastStory };

/** One night on one stage, seen from the audience, that changes as the visitor scrolls. */
export function NightStory({ night }: { night: keyof typeof stories }) {
  const {
    title = "ne deneyimleyeceksin?",
    tryTitle = "sen de dene",
    tryText = ["Hikayeyi oku, sorunu sor."],
    seats,
    scenes,
    demo,
    video,
  } = stories[night];
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);
  const [people, setPeople] = useState(roles);
  const list = useRef<HTMLOListElement>(null);

  // The same registered people the Match section shows, first names only.
  const usesPeople = scenes.some(({ phone }) => phone === "people");
  useEffect(() => {
    if (!seen || !usesPeople) return;
    listPeople()
      .then((rows) => {
        const shown = rows
          .filter((row) => row.name && row.photoUrl && workOf(row) && workOf(row).length <= 24)
          .slice(0, 3);
        if (shown.length === 3)
          setPeople(
            shown.map((row) => ({
              name: row.name.trim().split(/\s+/)[0],
              work: workOf(row),
              photo: row.photoUrl,
            })),
          );
      })
      .catch(() => {});
  }, [seen, usesPeople]);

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
  // One phone for the whole night; while it is down it keeps what it last showed.
  const before = scenes.map(({ phone }) => !!phone).lastIndexOf(true, at);
  const phoneAt = before < 0 ? scenes.findIndex(({ phone }) => phone) : before;
  const phone = scenes[phoneAt].phone;
  const phoneOn = seen && phoneAt === at;
  return (
    <section className="kt" id="deneyim" data-night={night}>
      <div className="ev-in">
        <h2>{title}</h2>
        <div className="kt-grid">
          <div
            className="kt-stage"
            aria-hidden="true"
            data-phone={!!scene.phone || undefined}
            data-sent={typeof scenes[at - 1]?.phone === "object" || undefined}
          >
            {night === "fast" && <img className="kt-lights" src="/gece/isiklar.svg" alt="" loading="lazy" />}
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
              <img className="kt-table" src="/gece/masa.svg" alt="" loading="lazy" />
            ) : (
              <img className="kt-crowd" src="/gece/salon.svg" alt="" loading="lazy" />
            )}
            {scenes.some(({ mic }) => mic) && (
              <img
                className="kt-mic"
                data-on={scene.mic || undefined}
                src="/gece/mikrofon.svg"
                alt=""
                loading="lazy"
              />
            )}
            <div className="kt-phone" data-on={phoneOn || undefined}>
              <img src="/gece/telefon.svg" alt="" loading="lazy" />
              {typeof phone === "object" ? (
                <Typing key={phoneAt} message={phone} on={phoneOn} />
              ) : (
                phone && <AppScreen key={phone} view={phone} people={people} />
              )}
            </div>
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
              <h2>{tryTitle}</h2>
              {tryText.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
            <NightDemo {...demo} />
          </div>
        )}
        {video && (
          <div className="kt-film">
            <h2>etkinliği nasıl deneyimleyeceksin?</h2>
            <VideoPopup {...video} title="notwork sahne videosu" className="kt-play">
              <img
                src={video.poster}
                {...photoSizes(video.poster, "340px")}
                alt=""
                loading="lazy"
              />
              <span>
                <Play size={20} fill="currentColor" aria-hidden="true" /> Videoyu oynat
              </span>
            </VideoPopup>
          </div>
        )}
        {!demo && <p className="kt-note">Yazılanlar örnek.</p>}
      </div>
    </section>
  );
}
