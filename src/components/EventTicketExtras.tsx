import { ArrowUpRight, Check } from "lucide-react";
import type { ReactNode } from "react";

/** Google Maps block for the ticket page. `known` is false while only the city is announced. */
export function EventLocation({
  query,
  title,
  address,
  known,
  english,
}: {
  query: string;
  title: string;
  address?: string;
  known: boolean;
  english?: boolean;
}) {
  const q = encodeURIComponent(query);
  return (
    <section className="ep-place">
      <div>
        <h2>{english ? "Getting there" : "Nerede?"}</h2>
        <p className="ep-place-name">{title}</p>
        <p>
          {known
            ? address
            : english
              ? "The venue will be announced soon."
              : "Mekan açıklandığında adres ve konum burada olacak."}
        </p>
        {known && (
          <a
            className="ui-link"
            href={`https://www.google.com/maps/search/?api=1&query=${q}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {english ? "Open in Google Maps" : "Google Maps'te aç"}{" "}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        )}
      </div>
      <iframe
        title={`${title} · Google Maps`}
        src={`https://maps.google.com/maps?q=${q}&z=${known ? 16 : 11}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>
  );
}

// Example people and answers; no real participant data.
const people = [
  { name: "Deniz", job: "Ürün tasarımcısı", image: "/brand/route-demo-deniz.jpg" },
  { name: "Ece", job: "Kurucu", image: "/brand/route-demo-ece.jpg" },
  { name: "Mert", job: "Yazılım geliştirici", image: "/brand/route-demo-mert.jpg" },
];
const words = [
  ["cesaret", 30],
  ["ortaklık", 21],
  ["fikir", 25],
  ["merak", 18],
  ["yeni iş", 28],
  ["yatırımcı", 17],
  ["ekip", 23],
  ["ilham", 19],
] as const;

const steps: { title: string; text: string; screen: ReactNode }[] = [
  {
    title: "Kendini anlat",
    text: "Kapıda telefonundan giriyorsun. Ne yaptığını ve kiminle tanışmak istediğini yazman yeterli.",
    screen: (
      <>
        <b className="app-title">Profil bilgilerin</b>
        <span className="app-field">
          <small>Ünvan</small>Ürün tasarımcısı
        </span>
        <span className="app-field">
          <small>Paylaşabileceklerin</small>Arayüz tasarımı, prototip
        </span>
        <span className="app-field">
          <small>Bu buluşmada aradığın</small>Birlikte ürün çıkaracağım bir ekip
        </span>
        <span className="app-button">Kaydet</span>
      </>
    ),
  },
  {
    title: "Match grubunu bulsun",
    text: "Profiline uyan kişilerle üçlü gruba düşüyorsun. İstersen gece boyunca yeni gruba geçiyorsun.",
    screen: (
      <>
        <b className="app-title">Grubun hazır</b>
        {people.map((person) => (
          <span key={person.name} className="app-person">
            <img src={person.image} alt="" loading="lazy" width={40} height={40} />
            <span>
              {person.name}
              <small>{person.job}</small>
            </span>
          </span>
        ))}
        <span className="app-note">Son dönemde yaptığın en öğretici hata neydi?</span>
        <span className="app-button">Yeni gruba geç</span>
      </>
    ),
  },
  {
    title: "Wordcloud'a cevap ver",
    text: "Sahnedeki soruya tek kelimeyle cevap veriyorsun, salonun cevabı ekranda büyüyor.",
    screen: (
      <>
        <b className="app-title">Bugün burada nasıl bağlantılar arıyorsun?</b>
        <span className="app-cloud">
          {words.map(([word, size]) => (
            <i key={word} style={{ fontSize: size }}>
              {word}
            </i>
          ))}
        </span>
        <span className="app-field">Tek kelime yaz</span>
        <span className="app-button">Paylaş</span>
      </>
    ),
  },
  {
    title: "Five'ta birlikte üret",
    text: "Takımınla bir fikri tasarlıyor, sahneye gönderiyor ve diğer takımları puanlıyorsun.",
    screen: (
      <>
        <b className="app-title">En iyi kafeyi seç</b>
        <span className="app-quote">
          Kıyı Kahve<small>Gün batımı her akşam bizde.</small>
        </span>
        {["Yaratıcılık", "Mekan konsepti", "İmza ürünü"].map((label, row) => (
          <span key={label} className="app-score">
            {label}
            <span>
              {[1, 2, 3, 4, 5].map((n) => (
                <i key={n} data-on={n === 5 - (row % 2)}>
                  {n}
                </i>
              ))}
            </span>
          </span>
        ))}
        <span className="app-button">
          <Check size={15} aria-hidden="true" /> Puanını gönder
        </span>
      </>
    ),
  },
];

export function EventAppPreview() {
  return (
    <section className="ep-app">
      <h2>Uygulama nasıl çalışıyor?</h2>
      <p>
        Ek bir şey indirmiyorsun; etkinlik gecesi telefonunun tarayıcısında açılıyor. Ekranlar
        örnektir.
      </p>
      <ol tabIndex={0} aria-label="Uygulama adımları, yana kaydır">
        {steps.map((step) => (
          <li key={step.title}>
            <div className="app-phone" aria-hidden="true">
              <div className="app-screen">
                <img className="app-logo" src="/brand/notwork-logo.png" alt="" loading="lazy" />
                {step.screen}
              </div>
            </div>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
