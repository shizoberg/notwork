import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Belief, Intelligence, Nodes } from "@/components/Deck";
import { DeckApp, FiveTable } from "@/components/DeckPhone";
import { DeckShell, PhotoSlide, Slide, TrySlide, type Tone } from "@/components/DeckShell";
import { kulisDemo, NightDemo, sahneDemo } from "@/components/EventNight";
import { splitSiteEvents } from "@/lib/site-events";
import { wrapped, wrappedNights } from "@/lib/wrapped-2026";

/* Pieces shared by the decks */

function Opening({
  title,
  text,
  image,
  next,
  tone,
}: {
  title: string;
  text: string;
  image: string;
  next: string;
  tone: Tone;
}) {
  return (
    <Slide id="kapak" className="sn-open" tone={tone}>
      <div className="sn-rings">
        <img src={image} alt="" />
      </div>
      <h1>{title}</h1>
      <p>{text}</p>
      <a href={`#${next}`}>
        Başla <ArrowRight size={20} aria-hidden="true" />
      </a>
    </Slide>
  );
}

type Row = readonly [name: string, text: string];
function Rows({
  id,
  tone,
  title,
  text,
  rows,
  children,
}: {
  id: string;
  tone: Tone;
  title: string;
  text?: string;
  rows: readonly Row[];
  children?: ReactNode;
}) {
  return (
    <Slide id={id} tone={tone}>
      <header>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </header>
      <ul className="sn-rows" data-many={rows.length > 4 || undefined}>
        {rows.map(([name, line]) => (
          <li key={name}>
            <h3>{name}</h3>
            <p>{line}</p>
          </li>
        ))}
      </ul>
      {children}
    </Slide>
  );
}

/** Choices on one side, what the chosen one looks like on the other. */
function Picker({
  id,
  tone,
  title,
  text,
  items,
}: {
  id: string;
  tone: Tone;
  title: string;
  text: string;
  items: readonly { name: string; text: string; photo: string }[];
}) {
  const [at, setAt] = useState(0);
  return (
    <Slide id={id} tone={tone} className="sn-pick">
      <header>
        <h2>{title}</h2>
        <p>{text}</p>
      </header>
      <div className="sn-choices" role="group" aria-label={title}>
        {items.map((item, index) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={at === index}
            onClick={() => setAt(index)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <figure key={at}>
        <img src={items[at].photo} alt="" />
        <figcaption aria-live="polite">{items[at].text}</figcaption>
      </figure>
    </Slide>
  );
}

function Drawing({
  id,
  tone,
  title,
  text,
  image,
  alt,
}: {
  id: string;
  tone: Tone;
  title: string;
  text: string;
  image: string;
  alt: string;
}) {
  return (
    <Slide id={id} tone={tone} className="sn-draw">
      <header>
        <h2>{title}</h2>
        <p>{text}</p>
      </header>
      <img src={image} alt={alt} loading="lazy" />
    </Slide>
  );
}

const crowd = wrappedNights.filter((night) => night.people);
function Numbers({ id, tone, text }: { id: string; tone: Tone; text: string }) {
  return (
    <Slide id={id} tone={tone}>
      <header>
        <h2>2026 nasıl geçti?</h2>
        <p>{text}</p>
      </header>
      <dl className="sn-counts">
        <div>
          <dt>gece</dt>
          <dd>{wrappedNights.length}</dd>
        </div>
        <div>
          <dt>katılım</dt>
          <dd>{wrapped.visits}+</dd>
        </div>
        <div>
          <dt>şehir</dt>
          <dd>{wrapped.cities.length}</dd>
        </div>
      </dl>
      <p className="sn-small">
        {`Katılım, sayısı yayınlanan ${crowd.length} gecenin toplamı. Birden fazla gelen her gecede sayıldı. Şehirler: ${wrapped.cities.map(({ name }) => name).join(", ")}.`}
      </p>
    </Slide>
  );
}

function Ending({
  tone,
  title,
  text,
  children,
}: {
  tone: Tone;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <Slide id="son" tone={tone} className="sn-end">
      <header>
        <h2>{title}</h2>
        <p>{text}</p>
      </header>
      <div className="sn-links">{children}</div>
    </Slide>
  );
}

const nightDate = new Intl.DateTimeFormat("tr", { day: "numeric", month: "long", timeZone: "UTC" });
function NextNights({ title }: { title: string }) {
  const nights = splitSiteEvents().upcoming.filter((event) => event.title === title && event.href);
  if (!nights.length)
    return (
      <Link to="/etkinlikler" className="sn-link">
        Yaklaşan etkinlikler <ArrowUpRight size={20} aria-hidden="true" />
      </Link>
    );
  return nights.map((night) => (
    <a key={night.id} href={night.href} className="sn-link">
      {`${nightDate.format(new Date(night.dateIso))}, ${night.city}`}
      <ArrowUpRight size={20} aria-hidden="true" />
    </a>
  ));
}

/* notwork sahne, written for the people who will speak */

const minutes = [
  { name: "neydi?", size: 2, text: "Ne yapmak istiyordun? Bizi o günün başına götür." },
  { name: "ne oldu?", size: 4, text: "İşin bozulduğu anı anlat. En çok merak edilen yer burası." },
  { name: "ne kaldı?", size: 3, text: "Bugün aynı yerde olsan neyi farklı yapardın?" },
  { name: "sen sor", size: 1, text: "Salona bir soru bırak. Gecenin sohbeti oradan başlar." },
];
function Minutes() {
  const [at, setAt] = useState(1);
  return (
    <Slide id="on-dakika" tone="sand">
      <header>
        <h2>10 dakikan var</h2>
        <p>Şöyle bölebilirsin. Bir parçaya dokun.</p>
      </header>
      <div className="sn-time" role="group" aria-label="10 dakikanın bölümleri">
        {minutes.map((part, index) => (
          <button
            key={part.name}
            type="button"
            style={{ flexGrow: part.size }}
            aria-pressed={at === index}
            onClick={() => setAt(index)}
          >
            <b>{part.size}</b> dk
          </button>
        ))}
      </div>
      <div className="sn-part" key={at} aria-live="polite">
        <h3>{minutes[at].name}</h3>
        <p>{minutes[at].text}</p>
      </div>
    </Slide>
  );
}

function SahneDeck() {
  return (
    <DeckShell
      slides={[
        ["kapak", "sahne"],
        ["inanc", "inancımız"],
        ["ne", "ne anlatılır?"],
        ["on-dakika", "10 dakikan"],
        ["nasil", "nasıl anlatılır?"],
        ["sahne-dene", "salon soruyor"],
        ["salon", "seni dinleyenler"],
        ["aksam", "o akşam"],
        ["son", "sıra sende"],
      ]}
    >
      <Opening
        tone="coral"
        title="sahne senin"
        text="notwork sahne'de olmayan işini anlatmaya davetlisin."
        image="/community/24.jpg"
        next="inanc"
      />
      <Belief />
      <Rows
        id="ne"
        tone="mint"
        title="ne anlatılır?"
        text="Başarı hikayesi aramıyoruz. Olmayanı, rahatça konuşuyoruz."
        rows={[
          ["başarısız kariyerler", "Batan iş, yanlış karar, alınamayan terfi."],
          ["yarım kalan maceralar", "Başlayıp bitiremediğin, dönüp güldüğün şeyler."],
          ["yapamadıkların", "Hayatta hep ertelediğin o şey ve nedeni."],
        ]}
      />
      <Minutes />
      <Rows
        id="nasil"
        tone="blue"
        title="nasıl anlatılır?"
        rows={[
          ["kendi ağzından", "Ders verme, yaşadığını anlat."],
          ["tek bir hikaye", "Bütün kariyerini değil, bir anı seç."],
          ["az slayt", "Fotoğraf ya da tek cümle yeter. Slaytsız da olur."],
          ["isim verme", "Başka kişileri ve şirketleri adıyla anma."],
        ]}
      />
      <TrySlide
        id="sahne-dene"
        title="salon soruyor"
        intro="Hikayen bitince mikrofon salona da uzanır. Dene."
      >
        <NightDemo {...sahneDemo} />
      </TrySlide>
      <PhotoSlide
        id="salon"
        tone="curtain"
        photo={26}
        title="salon"
        intro="Seni yargılamaya değil, dinlemeye gelen insanlar."
        points={["Kasım 2026 İzmir: 109 kişi", "Ekim 2026 İzmir: 94 kişi", "Her gece üç konuşmacı"]}
      />
      <Drawing
        id="aksam"
        tone="lilac"
        title="hikayen sohbete döner"
        text="Sahneden inince iş bitmez. Match insanları küçük gruplara ayırır, sohbet senin hikayenle başlar."
        image="/gece/sahne.jpg"
        alt="Çizim: Sahnede üç konuşmacı oturuyor, salondan bir el mikrofon tutuyor, öndeki telefonda gecenin akışı açık"
      />
      <Ending
        tone="coral"
        title="mikrofon sende"
        text="Başlığını yaz, hikayeni kısaca anlat. Ekibimiz sana dönsün."
      >
        <Link to="/sunum-yukle" className="sn-go">
          Hikayeni gönder <ArrowRight size={20} aria-hidden="true" />
        </Link>
        <NextNights title="notwork sahne" />
      </Ending>
    </DeckShell>
  );
}

/* notwork fast */

function FastDeck() {
  return (
    <DeckShell
      slides={[
        ["kapak", "fast"],
        ["inanc", "inancımız"],
        ["neden", "neden fast?"],
        ["masa", "bir masa"],
        ["fast-dene", "masaya otur"],
        ["tur", "gece akışı"],
        ["gece", "geceden"],
        ["son", "gel"],
      ]}
    >
      <Opening
        tone="blue"
        title="fast"
        text="Derdini söyle, masan çözüm arasın. Bir gecede bir sürü yeni insan."
        image="/community/2.jpg"
        next="inanc"
      />
      <Belief />
      <Rows
        id="neden"
        tone="sand"
        title="tanışmak neden zor?"
        text="Kalabalığa girersin, kimseye nasıl yaklaşacağını bilemezsin. Fast bunu çözer."
        rows={[
          ["konu hazır", "Ne konuşsam diye düşünmezsin, masada bir dert var."],
          ["masa küçük", "Beş kişi. Herkese söz gelir."],
          ["tur kısa", "Sohbet sarmazsa yeni masa hemen gelir."],
        ]}
      />
      <Drawing
        id="masa"
        tone="mint"
        title="beş kişi, tek dert"
        text="Biri derdini söyler, dört kişi kendi deneyiminden çözüm arar. En iyi fikri birlikte seçersiniz."
        image="/gece/fast.jpg"
        alt="Çizim: Dört kişi yuvarlak masada oturuyor, öndeki telefonda ilk müşterimi nasıl bulurum yazıyor"
      />
      <TrySlide id="fast-dene" title="masaya otur" intro="Boş sandalyelere dokun, masayı doldur.">
        <FiveTable />
      </TrySlide>
      <Rows
        id="tur"
        tone="coral"
        title="gece nasıl akar?"
        rows={[
          ["kodunu okut", "Kapıda telefonundan katılırsın."],
          ["masanı bul", "Bir dert seç ya da kendi derdini yaz."],
          ["yeni tura geç", "Grup değişir, yeni insanlar gelir."],
          ["sohbete kal", "DJ çalar, beğendiğin sohbete dönersin."],
        ]}
      />
      <PhotoSlide
        id="gece"
        tone="curtain"
        photo={3}
        title="fast"
        intro="Kartvizit yok, unvan yok. Önce insan."
        points={["Eylül 2026 İzmir: 90 kişi", "Aralık 2026 İzmir: 84 kişi", "Beş kişilik masalar"]}
      />
      <Ending
        tone="mint"
        title="bir masa da senin"
        text="Katılmak, mekanında yapmak ya da ekibin için kurmak istersen konuşalım."
      >
        <Link to="/fast" className="sn-go">
          Fast'i yakından gör <ArrowRight size={20} aria-hidden="true" />
        </Link>
        <NextNights title="notwork fast" />
      </Ending>
    </DeckShell>
  );
}

/* notwork kulis */

function KulisDeck() {
  return (
    <DeckShell
      slides={[
        ["kapak", "kulis"],
        ["inanc", "inancımız"],
        ["neden", "neden kulis?"],
        ["sahne-ustu", "sahnede"],
        ["kulis-dene", "isimsiz yaz"],
        ["guven", "güvende kal"],
        ["uzman", "uzman konuk"],
        ["son", "gel"],
      ]}
    >
      <Opening
        tone="curtain"
        title="kulis"
        text="İş hayatının konuşulmayanlarını isimsiz yazıyor, sahnede birlikte konuşuyoruz."
        image="/community/22.jpg"
        next="inanc"
      />
      <Belief />
      <Rows
        id="neden"
        tone="rose"
        title="içinde tutma"
        text="İşte yaşanan çoğu şey koridorda fısıldanır. Biz ona güvenli bir sahne açıyoruz."
        rows={[
          ["yalnız değilsin", "Salonda aynısını yaşamış biri çıkar."],
          ["adını koyarız", "Yaşadığın şey normal mi, birlikte bakarız."],
          ["çıkış ararız", "Uzman ve salon, ne yapılabileceğini konuşur."],
        ]}
      />
      <Drawing
        id="sahne-ustu"
        tone="mint"
        title="sen yaz, İrem okusun"
        text="Yerinden kalkmadan telefonundan yazarsın. İrem sahnede okur, konuk uzman yorumlar, salon da mesaj atar."
        image="/gece/kulis.jpg"
        alt="Çizim: Seyirci telefonuna yaşadığını isimsiz yazıyor, sahnede konuk uzman ve İrem oturuyor"
      />
      <TrySlide
        id="kulis-dene"
        title="isimsiz yaz"
        intro="Gönder, sahnede nasıl karşılandığını gör."
      >
        <NightDemo {...kulisDemo} />
      </TrySlide>
      <Rows
        id="guven"
        tone="sand"
        title="burada güvendesin"
        rows={[
          ["adın sorulmaz", "Yazan kişi ekranda görünmez."],
          ["önce ekip okur", "Onaylanmayan hiçbir şey sahneye gelmez."],
          ["isim yok", "Kişi ve şirket adları sahneye taşınmaz."],
          ["istersen sadece dinle", "Yazmak da konuşmak da senin kararın."],
        ]}
      />
      <Rows
        id="uzman"
        tone="lilac"
        title="uzman konuk"
        text="Her kuliste bir psikolog veya avukat bizimle. Teşhis koymaz, dava yürütmez; yol gösterir."
        rows={[
          ["psikolog", "Yaşananın insanda ne bıraktığını anlatır."],
          ["avukat", "Hakların neler, nereden başlanır, onu anlatır."],
          ["ikinci yarı", "Çoktan seçmeli, komik sorularla biraz da güleriz."],
        ]}
      />
      <Ending
        tone="curtain"
        title="bu gece yalnız değilsin"
        text="Yazmak, dinlemek ya da uzman konuk olmak için yerin hazır."
      >
        <NextNights title="notwork kulis" />
        <a href="mailto:berk@notwork.me?subject=notwork%20kulis%20konuk" className="sn-link">
          Uzman konuk ol <ArrowUpRight size={20} aria-hidden="true" />
        </a>
      </Ending>
    </DeckShell>
  );
}

/* Nodes, for organisers */

function NodesDeck() {
  return (
    <DeckShell
      slides={[
        ["kapak", "nodes"],
        ["inanc", "inancımız"],
        ["zeka", "app vizyonumuz"],
        ["islev", "ne yapar?"],
        ["uygulama", "dene"],
        ["organizator", "organizatör"],
        ["alan", "hangi alanlar?"],
        ["veri", "gizlilik"],
        ["nodes", "uygulama"],
        ["son", "konuşalım"],
      ]}
    >
      <Opening
        tone="ink"
        title="nodes."
        text="Etkinliğindeki insanları gerçekten tanıştıran yazılım."
        image="/community/5.jpg"
        next="inanc"
      />
      <Belief />
      <Intelligence />
      <Rows
        id="islev"
        tone="mint"
        title="ne yapar?"
        text="Hepsini kullanman gerekmez. Etkinliğine ne gerekiyorsa onu açarsın."
        rows={[
          ["kodla katılım", "Genel QR ya da kişiye özel kodla giriş."],
          ["Match", "İlgili kişileri 2 ile 6 kişilik gruplarda buluşturur."],
          ["Five", "Ortak bir dert etrafında konu masaları kurar."],
          ["Wordcloud, Quiz, Anket", "Salonun fikri sahnedeki ekrana gelir."],
          ["program ve duyuru", "Saatler ve değişiklikler herkesin telefonunda."],
          ["kalıcı bağlantı", "İki taraf da onaylarsa bağ etkinlikten sonra sürer."],
        ]}
      />
      <Slide id="uygulama">
        <header>
          <h2>katılımcının ekranı</h2>
          <p>Üç aracı burada dene.</p>
        </header>
        <DeckApp />
      </Slide>
      <Rows
        id="organizator"
        tone="sand"
        title="sen hazırla, onlar katılsın"
        rows={[
          ["bilgileri gir", "Tarih, yer, kapak ve program."],
          ["deneyimi seç", "Match, Five, anket. İstediğin kadar."],
          ["katılımı aç", "QR'ı indir ya da davet kodu gönder."],
          ["canlı yönet", "Duyuru yap, soruyu aç, eşleştirmeyi başlat."],
        ]}
      />
      <Rows
        id="alan"
        tone="coral"
        title="hangi alanlar?"
        rows={[
          ["fuar ve konferans", "Kalabalığın içinde doğru insanı buldurur."],
          ["şirket", "Farklı ekiplerdeki çalışanları tanıştırır."],
          ["teknopark", "Birinin ihtiyacını diğerinin deneyimiyle buluşturur."],
          ["üniversite", "Öğrenci toplulukları ve mezun ağları için."],
          ["coworking", "Aynı alanı paylaşanlar birbirini de tanır."],
          ["topluluk", "Tek etkinlikten süren bir çevre çıkarır."],
        ]}
      />
      <Rows
        id="veri"
        tone="lilac"
        title="bilgi kişinin kendisinde"
        rows={[
          ["notlar özel", "Kişisel notları organizatör görmez."],
          ["bağlantı onaylı", "İki taraf istemeden iletişim açılmaz."],
          ["yapay zeka izinli", "Analiz için ayrıca izin alınır."],
        ]}
      />
      <Nodes />
      <Ending
        tone="blue"
        title="etkinliğini anlat"
        text="Tarih, yaklaşık kişi sayısı ve ne istediğin yeter. Akışı birlikte kuralım, alanına göre özel de geliştirelim."
      >
        <a
          href="https://nodes-app.com/iletisim/"
          target="_blank"
          rel="noopener noreferrer"
          className="sn-go"
        >
          Demo iste <ArrowRight size={20} aria-hidden="true" />
        </a>
        <a
          href="https://nodes-app.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="sn-link"
        >
          nodes-app.com <ArrowUpRight size={20} aria-hidden="true" />
        </a>
      </Ending>
    </DeckShell>
  );
}

/* Sponsors */

const places = [
  {
    name: "kapı",
    photo: "/community/2.jpg",
    text: "İlk temas. Karşılama masasında tadım yaptır, ürününü elden ver.",
  },
  {
    name: "yaka kartı",
    photo: "/community/10.jpg",
    text: "Gece boyunca herkesin üstünde. Kartta ve ipte markan durur.",
  },
  {
    name: "duvar",
    photo: "/community/7.jpg",
    text: "Fotoğrafı çekilen kartlar. Markanın sorusunu yazar, cevabı insanlara bırakırız.",
  },
  {
    name: "sahne",
    photo: "/community/4.jpg",
    text: "Bütün salonun baktığı ekran. Kısa bir anons ya da canlı soru.",
  },
  {
    name: "masa",
    photo: "/community/17.jpg",
    text: "En uzun sohbet burada. Ürünün masada durur, konuşmanın içine girer.",
  },
  {
    name: "telefon",
    photo: "/community/5.jpg",
    text: "Beklerken bakılan ekran. Kupon, anket ya da sıradaki sorunun sunumu.",
  },
  {
    name: "çıkış",
    photo: "/community/12.jpg",
    text: "Eve giden hediye. Ertesi gün masada seni hatırlatır.",
  },
];

const concepts = [
  {
    name: "sahne",
    photo: "/gece/sahne.jpg",
    text: "“İlk denemem” köşesi. İnsanlar ürününle ilk denemesini anlatır.",
  },
  {
    name: "fast",
    photo: "/gece/fast.jpg",
    text: "Markanın gerçek bir sorusu masaya gelir, beşer kişi çözüm arar.",
  },
  {
    name: "kulis",
    photo: "/gece/kulis.jpg",
    text: "Uzman konuğu desteklersin. Hikayelerin yanında ürün reklamı yapmayız.",
  },
  {
    name: "meslek gecesi",
    photo: "/community/26.jpg",
    text: "Eczacı, doktor ya da mimarlarla markana özel bir gece.",
  },
];

const corners = [
  {
    name: "itiraf köşesi",
    photo: "/community/wrapped-mikrofon.jpg",
    text: "Mikrofonu al, 30 saniyede hiç yapamadığın bir şeyi anlat.",
  },
  {
    name: "ilk tepki",
    photo: "/community/9.jpg",
    text: "Ürünü ilk kez dener, o anki tepkisi videoya girer.",
  },
  {
    name: "iki yabancı",
    photo: "/community/19.jpg",
    text: "Yeni tanışan iki kişi birbirine tek bir soru sorar.",
  },
  {
    name: "masadan fikir",
    photo: "/community/6.jpg",
    text: "Masa, bulduğu çözümü kameraya kendi söyler.",
  },
];

const adMoments = [
  {
    name: "bekleme anı",
    text: "Eşleşme aranırken kısa bir marka ekranı.",
    title: "grubun aranıyor",
    body: "Beklerken bir kahve? Standımız girişte.",
    action: "Standı bul",
  },
  {
    name: "canlı soru",
    text: "Senin sorun açılır, cevaplar sahneye düşer.",
    title: "markan soruyor",
    body: "Bugün seni en çok ne yordu?",
    action: "Cevapla",
  },
  {
    name: "masa sorusu",
    text: "Masalarda senin adınla bir konu açılır.",
    title: "markan masası",
    body: "Bu ürünü ilk kime anlatırdın?",
    action: "Masaya otur",
  },
  {
    name: "kupon",
    text: "O geceye özel gelir, standda kullanılır.",
    title: "bu gece sana",
    body: "Kodu standda göster, hediyeni al.",
    action: "Kodu aç",
  },
];
function LiveAd() {
  const [at, setAt] = useState(0);
  const ad = adMoments[at];
  return (
    <Slide id="canli" tone="lilac" className="sn-ad">
      <header>
        <h2>uygulamada canlı reklam</h2>
        <p>Sohbeti bölmez, gecenin boşluklarında görünür. Her marka için ayrıca kurarız.</p>
      </header>
      <div className="sn-choices" role="group" aria-label="Reklam anı">
        {adMoments.map((item, index) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={at === index}
            onClick={() => setAt(index)}
          >
            {item.name}
          </button>
        ))}
        <p aria-live="polite">{ad.text}</p>
      </div>
      <div className="sn-phone">
        <div className="sn-screen" key={at}>
          <small>Reklam</small>
          <h3>{ad.title}</h3>
          <p>{ad.body}</p>
          <span>{ad.action}</span>
        </div>
      </div>
    </Slide>
  );
}

/** Type a brand and see it on the night. Nothing typed here leaves the page. */
function BrandNight() {
  const [typed, setTyped] = useState("");
  const [night, setNight] = useState("sahne");
  const brand = typed.trim() || "markan";
  return (
    <Slide id="isim" tone="blue" className="sn-brand">
      <header>
        <h2>gecenin adında sen</h2>
        <p>Markanı yaz, gecede nasıl duracağını gör.</p>
        <div className="sn-brand-form">
          <input
            aria-label="Marka adı"
            placeholder="Marka adı"
            maxLength={18}
            autoComplete="off"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
          {["sahne", "fast", "kulis"].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={night === name}
              onClick={() => setNight(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </header>
      <div className="sn-mock">
        <div className="sn-mock-stage" data-night={night}>
          <p>
            notwork {night}
            <span>× {brand}</span>
          </p>
        </div>
        <div className="sn-mock-app">
          <b>{brand} soruyor</b>
          <p>Bugün seni en çok ne yordu?</p>
          <span>Cevapla</span>
          <small>Reklam</small>
        </div>
        <div className="sn-mock-tag">
          <b>notwork</b>
          <p>Merhaba, ben</p>
          <small>{brand} ile</small>
        </div>
      </div>
    </Slide>
  );
}

const clips = [
  ["çek", "Köşeye kamera ve mikrofon kurarız. Herkese aynı kısa soru."],
  ["izin al", "Görünen herkes çekimden önce açık rıza verir."],
  ["kurgula", "En iyi anlar dikey, kısa ve altyazılı videoya döner."],
  ["paylaş", "Katılımcı kendi videosunu alır, marka onaylı videoları yayınlar."],
] as const;
function Clips() {
  const [playing, setPlaying] = useState<number | null>(null);
  return (
    <Slide id="icerik" tone="ink" className="sn-clips">
      <header>
        <h2>geceden videoya</h2>
        <p>Bunlar notwork gecesinden gerçek röportajlar. Birine dokun.</p>
      </header>
      <ul className="sn-reel">
        {[1, 2, 3, 4].map((n) => (
          <li key={n}>
            {playing === n ? (
              <video
                src={`/interviews/21-agustos-roportaj-${n}.mp4`}
                poster={`/interviews/21-agustos-roportaj-${n}-poster.jpg`}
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
                <img
                  src={`/interviews/21-agustos-roportaj-${n}-poster.jpg`}
                  alt=""
                  loading="lazy"
                />
                <span>İzle</span>
              </button>
            )}
          </li>
        ))}
      </ul>
      <ul className="sn-flow">
        {clips.map(([name, text]) => (
          <li key={name}>
            <h3>{name}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </Slide>
  );
}

function SponsorDeck() {
  return (
    <DeckShell
      slides={[
        ["kapak", "sponsor"],
        ["fikir", "fikrimiz"],
        ["sayilar", "2026"],
        ["yer", "nerede?"],
        ["isim", "gecenin adı"],
        ["konsept", "konsept"],
        ["canli", "canlı reklam"],
        ["deneyim", "deneyim köşesi"],
        ["icerik", "videoya çevir"],
        ["standart", "çekim standardı"],
        ["rapor", "rapor"],
        ["son", "konuşalım"],
      ]}
    >
      <Opening
        tone="coral"
        title="markan gecede"
        text="Logonu asmakla kalma. İnsanların anlattığı anın içinde ol."
        image="/community/18.jpg"
        next="fikir"
      />
      <Rows
        id="fikir"
        tone="ink"
        title="reklam değil, anı"
        text="Yapaylaşan bir dünyada insanlar gerçek olanı hatırlıyor. Markanı orada konumlandırıyoruz."
        rows={[
          ["dokunsun", "Ürününü görmesin, denesin."],
          ["konuşsun", "Markan bir sohbeti başlatsın."],
          ["anlatsın", "Deneyimini kendi sözleriyle videoya çeksin."],
        ]}
      />
      <Numbers
        id="sayilar"
        tone="sand"
        text="İş kuran, iş arayan, işini anlatmak isteyen insanlar aynı odada."
      />
      <Picker
        id="yer"
        tone="mint"
        title="nerede durursun?"
        text="Etkinlik alanında yedi nokta. Birini seç."
        items={places}
      />
      <BrandNight />
      <Picker
        id="konsept"
        tone="rose"
        title="her geceye başka fikir"
        text="Markanı gecenin ruhuna göre kurgularız."
        items={concepts}
      />
      <LiveAd />
      <Picker
        id="deneyim"
        tone="coral"
        title="insanlar kendisi anlatsın"
        text="Alanda küçük deneyimler kurarız. Fikir bizden, sözler katılımcıdan."
        items={corners}
      />
      <Clips />
      <Rows
        id="standart"
        tone="mint"
        title="çekim standardımız"
        text="Her markayla aynı kurallarla çalışmayı öneriyoruz."
        rows={[
          ["yazılı izin", "Çekimden önce alınır, vazgeçen videodan çıkar."],
          ["görünmek istemeyen", "Yaka kartında işaret taşır, kadraja girmez."],
          ["görüntü", "Dikey 9:16, en az 1080p, 15 ile 45 saniye arası."],
          ["ses ve altyazı", "Yaka mikrofonu ve her videoda altyazı."],
          ["açık etiket", "Marka işbirliği olduğu videoda yazar."],
          ["kulis istisnası", "İsimsiz yazanlar ve salon kaydedilmez."],
        ]}
      />
      <Rows
        id="rapor"
        tone="sand"
        title="gece bitince ne alırsın?"
        text="Kişi listesi değil, toplu sonuç. Katılımcıların kişisel bilgisi markayla paylaşılmaz."
        rows={[
          ["alan", "Gelen kişi ve standda deneyen sayısı."],
          ["uygulama", "Görüntülenme, cevap ve kullanılan kupon."],
          ["içerik", "Onaylı videolar, fotoğraflar ve izlenmeleri."],
          ["söylenenler", "Ürünün için en çok geçen cümleler."],
        ]}
      />
      <Ending
        tone="blue"
        title="ilk geceni kuralım"
        text="Markanı, hedefini ve aklındaki şehri yaz. Sana özel bir plan hazırlayalım."
      >
        <Link to="/sponsor" hash="gorusme" className="sn-go">
          Görüşme iste <ArrowRight size={20} aria-hidden="true" />
        </Link>
        <Link to="/etkinlikler" className="sn-link">
          Yaklaşan geceler <ArrowUpRight size={20} aria-hidden="true" />
        </Link>
      </Ending>
    </DeckShell>
  );
}

export const decks = {
  sahne: SahneDeck,
  fast: FastDeck,
  kulis: KulisDeck,
  nodes: NodesDeck,
  sponsor: SponsorDeck,
};
