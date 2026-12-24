import * as Dialog from "@radix-ui/react-dialog";
import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
import { InterviewReels } from "@/components/InterviewReels";
import { eventConfig as current } from "@/routes/17-ocak";

type Id = "solo" | "reels" | "price" | "early" | "countdown";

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
    id: "price",
    title: "Kişi başı fiyat",
    change:
      "İki kişilikte 750 TL kişi başı öne çıkıyor, toplam ve tasarruf altında açıkça yazıyor.",
    study:
      "Fiyatın sunuluşu satışı değiştiriyor. Araştırmadaki gizli ücret yöntemini kullanmıyoruz. (Blake ve ark., 2021)",
    measure: "İki kişilik bilet seçenlerin oranı",
  },
  {
    id: "early",
    title: "Erken dönem geri sayımı",
    change: "Bitiş tarihi açıkça yazıyor, yanında kalan gün ve saat.",
    study:
      "Gerekçeli süre sınırında e-posta açılması %9,80’den %12,07’ye çıktı. Satış etkisi gösterilmedi. (Hmurovic ve ark., 2023)",
    measure: "Son tarihten önceki günlerde bilet alanların oranı",
    sample:
      "5 Ocak örnek. 850 TL’nin altına inmeden, ancak fiyat o gün gerçekten artacaksa kullan.",
  },
  {
    id: "countdown",
    title: "Etkinliğe geri sayım",
    change: "Kapı açılışına kalan gerçek süre, saniye saniye.",
    study: "Listedeki makaleler bunu ölçmüyor, bu bizim denememiz.",
    measure: "“Bileti al”a basanların oranı",
  },
];
const suggested: Id[] = ["solo", "reels", "price", "countdown"];
const earlyEnd = Date.parse("2027-01-05T23:59:00+03:00");

function TimeLeft() {
  // Counted in the browser only, so the server and the page agree on first paint.
  const [now, setNow] = useState<number>();
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  if (now === undefined) return null;
  const hours = Math.max(0, Math.floor((earlyEnd - now) / 3_600_000));
  return (
    <b>
      {Math.floor(hours / 24)} gün {hours % 24} saat kaldı
    </b>
  );
}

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
    ["saat", 3600, 24],
    ["dakika", 60, 60],
    ["saniye", 1, 60],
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
  const [single, duo] = current.tickets;
  const saved = 2 * single.price - duo.price;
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
        {on.has("early") && (
          <span className="tl-note" data-tone="rose">
            <TimeLeft />
            Erken dönem biletleri 5 Ocak 23.59’da sona eriyor.
          </span>
        )}
        {on.has("countdown") && <Countdown />}
      </>
    ),
    tickets: current.tickets.map((ticket) => {
      if (ticket.id === "single")
        return {
          ...ticket,
          note: on.has("price") ? "İçecek ve Match dahil" : ticket.note,
        };
      if (ticket.id === "duo" && on.has("price"))
        return {
          ...ticket,
          unitPrice: ticket.price / 2,
          badge: undefined,
          note:
            saved > 0
              ? `Çift kişilik bilet. Toplam ${ticket.price} TL. İki ayrı bilete göre ${saved} TL tasarruf.`
              : `Çift kişilik bilet. Toplam ${ticket.price} TL.`,
        };
      if (ticket.id === "duo") return { ...ticket, note: `Çift kişilik bilet. ${ticket.note}` };
      return ticket;
    }),
  };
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
  const [on, setOn] = useState<Id[]>(suggested);
  const [notice, setNotice] = useState(false);
  // ?d=solo,price opens the page with exactly those ideas, so a version can be shared as a link.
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
  const isSuggested = on.length === suggested.length && suggested.every((id) => active.has(id));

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
      {notice && (
        <p className="tl-toast" role="status">
          Bu bir demo, burada bilet satılmıyor.
        </p>
      )}
      <div className="tl-bar" role="group" aria-label="Demo kontrolleri">
        <button type="button" aria-pressed={on.length === 0} onClick={() => choose([])}>
          Şu anki
        </button>
        <button type="button" aria-pressed={isSuggested} onClick={() => choose(suggested)}>
          Önerilen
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
