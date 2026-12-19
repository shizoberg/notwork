import { useEffect, useMemo, useRef, useState } from "react";
import { Gamepad2 } from "lucide-react";

// Quick table games for groups that just met. Everything runs on the phone; nothing is sent to the server.

const truths = [
  "Bu yıl seni en çok şaşırtan iş deneyimi neydi?",
  "İlk işinde yaptığın en komik hata neydi?",
  "Şu an aklında olan ama kimseye anlatmadığın bir proje fikri ne?",
  "Hangi beceriyi birinden öğrenmek isterdin?",
  "Kariyerinde aldığın en iyi tavsiye neydi?",
  "Bir gün tamamen farklı bir iş yapsan ne olurdu?",
  "Başarısızlıktan öğrendiğin en değerli şey ne?",
  "Masadaki biriyle birlikte ne üretmek isterdin?",
  "En son ne zaman 'bunu bilmiyorum' dedin ve ne öğrendin?",
  "İş hayatında seni en çok motive eden şey ne?",
  "Bu gece buraya gelmeye seni ne ikna etti?",
  "En çok gurur duyduğun küçük başarın ne?",
  "Hangi uygulamayı ya da aracı vazgeçilmez buluyorsun?",
  "Gençliğine bir iş tavsiyesi verecek olsan ne derdin?",
];
const dares = [
  "Yaptığın işi 10 saniyede, hiç teknik kelime kullanmadan anlat.",
  "Masadaki herkese birer gerçek iltifat et.",
  "Sağındaki kişinin işini onun yerine tanıt.",
  "Telefonundaki en son fotoğrafı göster ve hikâyesini anlat.",
  "En sevdiğin kafe siparişini bir reklam sloganı gibi sun.",
  "Masaya 30 saniyelik bir girişim fikri pitch'le.",
  "LinkedIn başlığını yüksek sesle oku ve masadan yeni bir başlık iste.",
  "Masadaki birinin adını ve işini 3 kelimeyle kafiyeli söyle.",
  "Bir sonraki tura kadar herkese unvanıyla hitap et.",
  "Bildiğin bir kısayolu ya da hayat hackini masaya öğret.",
  "En sevdiğin şarkının nakaratını mırıldan, masa tahmin etsin.",
  "Masadan biriyle bu gece için ortak bir hedef belirle.",
];
const words: Record<string, string[]> = {
  Meslekler: ["Barista", "Grafik tasarımcı", "Veri bilimci", "Pilot", "Aşçı", "Mimar", "Avukat", "Fotoğrafçı", "Öğretmen", "Diş hekimi", "Yazılım geliştirici", "Pazarlamacı", "Muhasebeci", "Psikolog", "Girişimci", "Gazeteci"],
  "İş dünyası": ["Toplantı", "Sunum", "Yatırımcı", "Maaş zammı", "Deadline", "Kahve molası", "Uzaktan çalışma", "Müşteri", "Bütçe", "Startup", "E-posta", "Ofis", "Logo", "Reklam", "Ekip", "Prototip"],
  "Kafe ve yemek": ["Latte", "Türk kahvesi", "Simit", "Cheesecake", "Espresso", "Menemen", "Kruvasan", "Limonata", "Baklava", "Pizza", "Çay", "Waffle", "Boyoz", "Kumru", "Dondurma", "Smoothie"],
};
const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5);

function TruthOrDare({ players }: { players: string[] }) {
  const [names, setNames] = useState(players);
  const [draft, setDraft] = useState("");
  const [turn, setTurn] = useState(0);
  const [card, setCard] = useState<{ kind: "Doğruluk" | "Cesaret"; text: string } | null>(null);
  const decks = useRef({ truth: shuffle(truths), dare: shuffle(dares) });
  useEffect(() => { if (players.length) setNames(players); }, [players.join("|")]);
  const player = names.length ? names[turn % names.length] : "";
  const draw = (kind: "Doğruluk" | "Cesaret") => {
    const deck = kind === "Doğruluk" ? "truth" : "dare";
    if (!decks.current[deck].length) decks.current[deck] = shuffle(kind === "Doğruluk" ? truths : dares);
    setCard({ kind, text: decks.current[deck].pop()! });
  };
  if (names.length < 2)
    return (
      <form className="ls-games-card" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { setNames([...names, draft.trim()]); setDraft(""); } }}>
        <p>Oyuncuları ekle (en az 2 kişi).</p>
        <p className="ls-caption">{names.join(" · ") || "Henüz oyuncu yok"}</p>
        <input value={draft} maxLength={30} placeholder="İsim yaz" onChange={(e) => setDraft(e.target.value)} />
        <button className="ls-primary">Ekle</button>
      </form>
    );
  return (
    <div className="ls-games-card">
      <small>SIRA</small>
      <h3>{player}</h3>
      {card ? (
        <article className="ls-games-prompt" data-kind={card.kind}>
          <small>{card.kind.toLocaleUpperCase("tr-TR")}</small>
          <p>{card.text}</p>
          <button className="ls-primary" onClick={() => { setCard(null); setTurn((t) => t + 1 + Math.floor(Math.random() * Math.max(1, names.length - 1))); }}>
            Tamam · sıradaki oyuncu
          </button>
        </article>
      ) : (
        <div className="ls-games-choice">
          <button className="ls-primary" onClick={() => draw("Doğruluk")}>Doğruluk</button>
          <button className="ls-primary" onClick={() => draw("Cesaret")}>Cesaret</button>
        </div>
      )}
    </div>
  );
}

function WhoAmI() {
  const [category, setCategory] = useState<string>("");
  const [deck, setDeck] = useState<string[]>([]);
  const [left, setLeft] = useState(60);
  const [results, setResults] = useState<{ word: string; ok: boolean }[]>([]);
  const playing = !!category && left > 0 && deck.length > 0;
  useEffect(() => {
    if (!category || left <= 0) return;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [category, left]);
  const start = (name: string) => {
    const pool = name === "Karışık" ? Object.values(words).flat() : words[name];
    setDeck(shuffle(pool));
    setResults([]);
    setLeft(60);
    setCategory(name);
  };
  const answer = (ok: boolean) => {
    if (!playing) return;
    setResults((r) => [...r, { word: deck[0], ok }]);
    setDeck((d) => d.slice(1));
    navigator.vibrate?.(ok ? 40 : [20, 40, 20]);
  };
  if (!category)
    return (
      <div className="ls-games-card">
        <p>Telefonu alnına koy, ekran arkadaşlarına baksın. Onlar kelimeyi söylemeden anlatsın; bildiysen sağa, pas geçeceksen sola dokun. 60 saniye.</p>
        <div className="ls-games-choice">
          {[...Object.keys(words), "Karışık"].map((name) => (
            <button key={name} className="ls-secondary" onClick={() => start(name)}>{name}</button>
          ))}
        </div>
      </div>
    );
  if (!playing) {
    const score = results.filter((r) => r.ok).length;
    return (
      <div className="ls-games-card">
        <small>SÜRE BİTTİ</small>
        <h3>{score} doğru</h3>
        <p className="ls-caption">{results.map((r) => (r.ok ? "✓ " : "✗ ") + r.word).join(" · ") || "Hiç kelime geçmedi."}</p>
        <div className="ls-games-choice">
          <button className="ls-primary" onClick={() => start(category)}>Sıradaki oyuncu</button>
          <button className="ls-secondary" onClick={() => setCategory("")}>Kategori değiştir</button>
        </div>
      </div>
    );
  }
  return (
    <div className="ls-games-forehead" role="group" aria-label="Ben kimim oyunu">
      <span className="ls-games-timer">{left}</span>
      <button className="ls-games-close" aria-label="Oyunu bitir" onClick={() => setLeft(0)}>✕</button>
      <strong>{deck[0]}</strong>
      <button className="ls-games-half" data-side="pass" aria-label="Pas" onClick={() => answer(false)}>← Pas</button>
      <button className="ls-games-half" data-side="ok" aria-label="Bildi" onClick={() => answer(true)}>Bildi →</button>
    </div>
  );
}

export function Games({ players = [] }: { players?: string[] }) {
  const [game, setGame] = useState<"" | "tod" | "who">("");
  const stablePlayers = useMemo(() => players.filter(Boolean), [players.join("|")]);
  return (
    <section className="ls-panel ls-games" aria-label="Games">
      <h2><Gamepad2 size={20} /> Games</h2>
      <p className="ls-caption">Masada kaynaşmak için 2 dakikalık hızlı oyunlar.</p>
      <div className="ls-games-choice">
        <button className={game === "tod" ? "ls-primary" : "ls-secondary"} onClick={() => setGame(game === "tod" ? "" : "tod")}>Doğruluk mu Cesaret mi</button>
        <button className={game === "who" ? "ls-primary" : "ls-secondary"} onClick={() => setGame(game === "who" ? "" : "who")}>Ben Kimim</button>
      </div>
      {game === "tod" && <TruthOrDare players={stablePlayers} />}
      {game === "who" && <WhoAmI />}
    </section>
  );
}
