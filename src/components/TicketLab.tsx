import * as Dialog from "@radix-ui/react-dialog";
import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
import { InterviewReels } from "@/components/InterviewReels";
import { eventConfig as current } from "@/routes/17-ocak";

type Id = "solo" | "reels" | "early" | "countdown";

const experiments: {
  id: Id;
  title: string;
  change: string;
  study: string;
  measure: string;
  sample?: string;
}[] = [
  {
    id: "solo",
    title: "Tek geliyorsan hiç dert etme",
    change: "Bilet seçiminin üstünde kısa bir cümle, altında tek gelenlere özel bir bölüm.",
    study:
      "Yalnız gidecekler etkinlikten 4,76 keyif bekledi, sonra 5,25 aldı. Çekince gerçekten büyük. (Ratner ve Hamilton, 2015)",
    measure: "Tek kişilik biletle “Bileti al”a basanların oranı",
  },
  {
    id: "reels",
    title: "Gelenler anlatıyor",
    change: "21 Ağustos katılımcılarının gerçek röportajları bilet sayfasında.",
    study:
      "Senin hipotezin: gerçek deneyim görmek belirsizliği azaltır. Listedeki makaleler bunu ölçmüyor.",
    measure: "Video açanların ve “Bileti al”a basanların oranı",
  },
  {
    id: "early",
    title: "Erken davran kartı",
    change: "Sayfa açıldıktan kısa süre sonra alttan gelen küçük kart. Kapatınca geri gelmez.",
    study: "Listedeki makaleler bunu ölçmüyor, bu bizim denememiz.",
    measure: "Karttan bilet seçimine geçenlerin ve “Bileti al”a basanların oranı",
  },
  {
    id: "countdown",
    title: "Etkinliğe geri sayım",
    change: "Kapı açılışına kalan gerçek süre, saniye saniye.",
    study: "Listedeki makaleler bunu ölçmüyor, bu bizim denememiz.",
    measure: "“Bileti al”a basanların oranı",
  },
];
const everything = experiments.map(({ id }) => id);
const eventStart = Date.parse("2027-01-17T20:00:00+03:00");

/** The real time left until the doors open. Gone once the event starts. */
function Countdown() {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = now === undefined ? undefined : Math.floor((eventStart - now) / 1000);
  if (left !== undefined && left <= 0) return null;
  const parts = [
    ["gün", 86_400, Infinity],
    ["sa", 3600, 24],
    ["dk", 60, 60],
    ["sn", 1, 60],
  ] as const;
  return (
    <span className="tl-count" role="timer" aria-label="Etkinliğe kalan süre">
      <b>Etkinliğe kalan süre</b>
      {parts.map(([label, size, wrap]) => {
        const value =
          left === undefined ? "--" : String(Math.floor(left / size) % wrap).padStart(2, "0");
        return (
          <span key={label}>
            <i key={value}>{value}</i>
            {label}
          </span>
        );
      })}
    </span>
  );
}

function configFor(on: Set<Id>): EventProductConfig {
  return {
    ...current,
    trackingId: "bilet-testi",
    trackingName: "Bilet testi",
    descriptionContent: (
      <>
        {current.description}
        {on.has("solo") && (
          <span className="tl-note" data-tone="sand">
            <b>Tek geliyorsan hiç dert etme</b>
            Match seni grubunla eşleştirir, ilk sohbet sorunu da biz hazırlarız.
          </span>
        )}
        {on.has("countdown") && <Countdown />}
      </>
    ),
  };
}

/** Slides in once, after the visitor had a moment to look. Says nothing about price or stock. */
function EarlyCard() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), 2500);
    return () => clearTimeout(timer);
  }, []);
  if (!open) return null;
  const choose = () => {
    setOpen(false);
    document.getElementById("biletler")?.scrollIntoView();
  };
  return (
    <aside className="tl-early" aria-label="Erken bilet">
      <button type="button" className="np-close" aria-label="Kapat" onClick={() => setOpen(false)}>
        <X size={22} aria-hidden="true" />
      </button>
      <h2>erken davran</h2>
      <p>17 Ocak biletleri satışta. Biletini şimdiden al, yerin hazır olsun.</p>
      <button type="button" className="tl-early-go" onClick={choose}>
        Biletimi seç
      </button>
    </aside>
  );
}

function SoloSection() {
  return (
    <section className="tl-solo">
      <div className="ev-in">
        <img src="/community/3.jpg" alt="Etkinlikte sohbet eden katılımcılar" loading="lazy" />
        <div>
          <h2>tek geliyorsan hiç dert etme</h2>
          <p>Kapıdan girdiğinde kimseyi tanımak zorunda değilsin.</p>
          <ol>
            <li>Kiminle tanışmak istediğini yaz.</li>
            <li>Match seni grubunla eşleştirsin.</li>
            <li>İlk sohbet sorusu bizden.</li>
          </ol>
        </div>
      </div>
    </section>
  );
}

export function TicketLab() {
  const [on, setOn] = useState<Id[]>(everything);
  const [notice, setNotice] = useState(false);
  // ?d=solo,reels opens the page with exactly those ideas, so a version can be shared as a link.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("d");
    if (wanted !== null)
      setOn(experiments.map(({ id }) => id).filter((id) => wanted.split(",").includes(id)));
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(false), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const choose = (next: Id[]) => {
    setOn(next);
    window.history.replaceState(
      window.history.state,
      "",
      `/bilet-testi?d=${next.join(",") || "yok"}`,
    );
  };
  const toggle = (id: Id) =>
    choose(on.includes(id) ? on.filter((item) => item !== id) : [...on, id]);
  const active = new Set(on);
  const isEverything = on.length === everything.length;

  // This page sells nothing: ticket buttons only say so.
  const holdTickets = (event: MouseEvent) => {
    if (!(event.target as HTMLElement).closest('[data-analytics="ticket_click"]')) return;
    event.preventDefault();
    event.stopPropagation();
    setNotice(true);
  };

  return (
    <>
      <div onClickCapture={holdTickets}>
        <EventProductPage config={configFor(active)}>
          {active.has("solo") && <SoloSection />}
          {active.has("reels") && <InterviewReels />}
        </EventProductPage>
      </div>
      {active.has("early") && <EarlyCard />}
      {notice && (
        <p className="tl-toast" role="status">
          Bu bir demo, burada bilet satılmıyor.
        </p>
      )}
      <div className="tl-bar" role="group" aria-label="Demo kontrolleri">
        <button type="button" aria-pressed={on.length === 0} onClick={() => choose([])}>
          Şu anki
        </button>
        <button type="button" aria-pressed={isEverything} onClick={() => choose(everything)}>
          Hepsi
        </button>
        <Dialog.Root>
          <Dialog.Trigger className="tl-open">
            <SlidersHorizontal size={19} aria-hidden="true" /> Deneyler {on.length}/
            {experiments.length}
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="tl-shade" />
            <Dialog.Content className="tl-sheet" aria-describedby={undefined}>
              <Dialog.Title>deneyler</Dialog.Title>
              <Dialog.Close className="np-close" aria-label="Kapat">
                <X size={24} aria-hidden="true" />
              </Dialog.Close>
              <p>Öncelik sırasıyla. Birini aç, sayfada ne değiştiğini gör.</p>
              <ol>
                {experiments.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={active.has(item.id)}
                      onClick={() => toggle(item.id)}
                    >
                      {item.title}
                      <i aria-hidden="true" />
                    </button>
                    <p>{item.change}</p>
                    {item.sample && <p className="tl-sample">{item.sample}</p>}
                    <details>
                      <summary>Araştırma ve ölçüm</summary>
                      <p>{item.study}</p>
                      <p>
                        <b>Neye bakacağız:</b> {item.measure}
                      </p>
                    </details>
                  </li>
                ))}
              </ol>
              <h3>Canlıda nasıl test ederiz?</h3>
              <p>
                Ziyaretçilerin yarısı şu anki sayfayı, yarısı tek bir değişikliği görür. Aynı anda
                birden çok deney açarsak hangisinin işe yaradığını bilemeyiz.
              </p>
              <p>
                Örnek hesap: 100 kişiden 5’i bilete basıyorsa ve bunu 8’e çıkarmak istiyorsak, her
                gruba yaklaşık 1.060 ziyaretçi gerekir. Daha azıyla çıkan fark şans olabilir.
              </p>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </>
  );
}
