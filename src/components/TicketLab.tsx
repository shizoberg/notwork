import * as Dialog from "@radix-ui/react-dialog";
import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { EventProductPage, type EventProductConfig } from "@/components/EventProductPage";
import { InterviewReels } from "@/components/InterviewReels";
import { eventConfig as current } from "@/routes/17-ocak";

type Id = "solo" | "reels" | "price" | "returning" | "early" | "scarce";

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
    title: "Tek geliyorsan doğru yerdesin",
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
    id: "returning",
    title: "Önceki katılımcıya özel",
    change: "Davet linkiyle gelene karşılama ve 100 TL avantaj.",
    study:
      "70 saha deneyinde indirim teklifi harcamayı ortalama %37,2 artırdı. (Sahni, Zou ve Chintagunta)",
    measure: "Davet gönderilenlerden bilet alanların oranı",
    sample: "100 TL örnek, karar verilmiş bir indirim değil.",
  },
  {
    id: "early",
    title: "Erken dönem geri sayımı",
    change: "Bitiş tarihi açıkça yazıyor, yanında kalan gün ve saat.",
    study:
      "Gerekçeli süre sınırında e-posta açılması %9,80’den %12,07’ye çıktı. Satış etkisi gösterilmedi. (Hmurovic ve ark., 2023)",
    measure: "Son tarihten önceki günlerde bilet alanların oranı",
    sample: "5 Ocak örnek. Yalnızca fiyat o gün gerçekten değişecekse kullan.",
  },
  {
    id: "scarce",
    title: "Kalan bilet sayısı",
    change: "Bilet seçiminin üstünde kalan yer bilgisi.",
    study:
      "Opera biletinde bu mesaj satın alma niyetini 3,14’ten 2,90’a düşürdü. En sona bırak. (Fenko ve ark., 2017)",
    measure: "“Bileti al”a basanların oranı, düşerse hemen kapat",
    sample: "8 bilet örnek. Yalnızca gerçek stokla kullan.",
  },
];
const suggested: Id[] = ["solo", "reels", "price"];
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

function configFor(on: Set<Id>): EventProductConfig {
  const off = on.has("returning") ? 100 : 0;
  const [single, duo] = current.tickets;
  const saved = 2 * (single.price - off) - duo.price;
  return {
    ...current,
    trackingId: "bilet-testi",
    trackingName: "Bilet testi",
    descriptionContent: (
      <>
        {current.description}
        {on.has("returning") && (
          <span className="tl-note" data-tone="lilac">
            <b>Daha önce notwork’te buluşmuştuk</b>
            Tek kişilik biletinde 100 TL avantajın hazır.
          </span>
        )}
        {on.has("solo") && (
          <span className="tl-note" data-tone="sand">
            <b>Tek geliyorsan doğru yerdesin</b>
            Match seni grubunla eşleştirir, ilk sohbet sorunu da biz hazırlarız.
          </span>
        )}
        {on.has("early") && (
          <span className="tl-note" data-tone="rose">
            <TimeLeft />
            Erken dönem biletleri 5 Ocak 23.59’da sona eriyor.
          </span>
        )}
        {on.has("scarce") && (
          <span className="tl-note" data-tone="rose">
            <b>Son 8 bilet</b>
          </span>
        )}
      </>
    ),
    tickets: current.tickets.map((ticket) => {
      if (ticket.id === "single")
        return {
          ...ticket,
          price: ticket.price - off,
          badge: off ? "100 TL avantaj" : ticket.badge,
          note: on.has("price") ? "İçecek ve Match dahil" : ticket.note,
        };
      if (ticket.id === "duo" && on.has("price"))
        return {
          ...ticket,
          unitPrice: ticket.price / 2,
          badge: undefined,
          note:
            saved > 0
              ? `Toplam ${ticket.price} TL. İki ayrı bilete göre ${saved} TL tasarruf.`
              : `Toplam ${ticket.price} TL.`,
        };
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
          <h2>tek geliyorsan doğru yerdesin</h2>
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
            <SlidersHorizontal size={19} aria-hidden="true" /> Deneyler {on.length}/6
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
