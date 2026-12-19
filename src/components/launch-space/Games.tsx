import { useEffect, useMemo, useRef, useState } from "react";
import { Gamepad2 } from "lucide-react";

// Quick table games for groups that just met. Everything runs on the phone; nothing is sent to the server.

// Getting-to-know-you prompts, deliberately not about work.
const truths = [
  "Çocukken ne olmak isterdin?",
  "En son ne zaman kahkahalarla güldün, neye?",
  "Hiç kimsenin bilmediği gizli bir yeteneğin var mı?",
  "En sevdiğin çocukluk anın hangisi?",
  "Bir süper gücün olsa ne olurdu?",
  "Hayatında yaptığın en çılgınca şey neydi?",
  "Telefonunda en çok kullandığın uygulama hangisi?",
  "Issız bir adaya üç şey götürebilsen neler olurdu?",
  "En son izlediğin ve herkese önerdiğin dizi ya da film ne?",
  "Hangi şarkıyı duyunca kendini tutamayıp söylersin?",
  "Bir gün başka biri olabilsen kim olurdun?",
  "En büyük korkun ne?",
  "Hayatında aldığın en iyi hediye neydi?",
  "Sabah insanı mısın, gece insanı mı?",
  "En sevdiğin yemeği hiç bıkmadan her gün yer misin?",
  "Gittiğin en güzel yer neresiydi?",
  "Henüz gitmediğin ama en çok gitmek istediğin yer neresi?",
  "Çocukluğunda en çok hangi çizgi filmi izlerdin?",
  "Hiç ünlü biriyle karşılaştın mı?",
  "Bugün buraya gelirken aklından ne geçiyordu?",
  "Kendini üç kelimeyle anlat.",
  "En son öğrendiğin yeni şey ne?",
  "Zamanı geri alabilsen hangi günü tekrar yaşardın?",
  "Kedi mi köpek mi?",
  "En tuhaf alışkanlığın ne?",
  "Hiç kaybolduğun bir yolculuk oldu mu?",
  "Bir haftalığına her şeyi bırakabilsen ne yapardın?",
  "En son kime teşekkür etmek istedin ama edemedin?",
  "Seni en kolay ne mutlu eder?",
  "Okulda en sevdiğin ders hangisiydi?",
  "İlk konserin hangisiydi?",
  "Hayatının filmi çekilse seni kim oynardı?",
  "Bir dil bir anda öğrenebilsen hangisi olurdu?",
  "En sevdiğin mevsim hangisi ve neden?",
  "Seni tanımayan birinin senin hakkında bilmesini istediğin bir şey ne?",
  "Bu masadaki birinde ilk fark ettiğin şey neydi?",
  "Hiç ezberden bildiğin bir şiir ya da replik var mı?",
  "Bir gününü tamamen boş geçirsen nasıl geçirirdin?",
];
const dares = [
  "Sağındaki kişiyi 10 saniyede taklit et.",
  "Masadaki herkese birer içten iltifat et.",
  "Telefonundaki son fotoğrafı göster ve hikâyesini anlat.",
  "En sevdiğin şarkının nakaratını mırıldan, masa tahmin etsin.",
  "Bir hayvan seç, onu sessizce canlandır; masa bilsin.",
  "Bir sonraki tura kadar her cümleni soru olarak kur.",
  "Masadan biriyle 3 ortak noktanızı 30 saniyede bul.",
  "En sevdiğin filmi tek kelime söylemeden anlat.",
  "Masadaki birine yeni bir lakap tak ve nedenini söyle.",
  "En iyi dans hareketini 5 saniyeliğine göster.",
  "Masadaki herkesin adını hızlıca sırayla söyle.",
  "Bir dakika boyunca sadece fısıldayarak konuş.",
  "Hayalindeki tatili bir reklam gibi sun.",
  "Masaya bildiğin en kötü espriyi yap.",
  "Bir sonraki tura kadar herkese 'efendim' diye hitap et.",
  "Gözlerin kapalıyken masadakilerin oturma sırasını söyle.",
  "En sevdiğin yemeğin tarifini spiker gibi anlat.",
  "Sol tarafındakiyle beşlik çak ve ona bir dilek tut.",
  "Telefonundaki en eski emojiyi göster ve neden kullandığını anlat.",
  "Masadan birinin yaptığı bir şeyi 10 saniyede övgüyle anlat.",
  "Kendini bir film fragmanı sesiyle tanıt.",
  "Bir tekerleme söyle; takılırsan baştan başla.",
  "Masadakilerle bir grup selfie'si çek.",
  "Hayatının en komik anını 20 saniyede anlat.",
  "Masadaki birinin cümlesini bir sonraki tura kadar tamamla.",
  "En sevdiğin ünlüyü taklit et, masa bilsin.",
  "Bildiğin bir sihirbazlık numarasını ya da el hilesini göster.",
  "Masaya bir bilmece sor.",
];
// Famous names for the forehead game. A big shuffled pool keeps rounds fresh.
const words: Record<string, string[]> = {
  "Türk ünlüler": ["Tarkan", "Sezen Aksu", "Barış Manço", "Kemal Sunal", "Cem Yılmaz", "Ajda Pekkan", "Zeki Müren", "Müslüm Gürses", "Şener Şen", "Türkan Şoray", "Kenan İmirzalıoğlu", "Hande Erçel", "Kıvanç Tatlıtuğ", "Beren Saat", "Haluk Bilginer", "Kadir İnanır", "Hadise", "Sertab Erener", "Mabel Matiz", "Sıla", "Ezhel", "Ceza", "Teoman", "Cem Karaca", "Neşet Ertaş", "Bergen", "Yılmaz Erdoğan", "Ata Demirer", "Gülşen", "Murat Boz", "Hülya Avşar", "Okan Bayülgen", "Acun Ilıcalı", "Demet Akalın", "Kuzey Tekinoğlu", "Erkin Koray", "Orhan Pamuk", "Elif Şafak", "Nazım Hikmet", "Aşık Veysel"],
  "Dünya ünlüleri": ["Taylor Swift", "Beyoncé", "Michael Jackson", "Madonna", "Elvis Presley", "Shakira", "Rihanna", "Ed Sheeran", "Adele", "Lady Gaga", "Leonardo DiCaprio", "Brad Pitt", "Angelina Jolie", "Tom Cruise", "Johnny Depp", "Meryl Streep", "Will Smith", "Charlie Chaplin", "Marilyn Monroe", "Audrey Hepburn", "Keanu Reeves", "Zendaya", "Bad Bunny", "Billie Eilish", "Freddie Mercury", "Bob Marley", "Elton John", "Oprah Winfrey", "Steve Jobs", "Bill Gates", "Elon Musk", "Mark Zuckerberg", "J. K. Rowling", "Stephen Hawking", "Albert Einstein", "Pablo Picasso", "Frida Kahlo", "Vincent van Gogh", "Leonardo da Vinci", "Coco Chanel"],
  "Sporcular": ["Hakan Şükür", "Arda Güler", "Hidayet Türkoğlu", "Naim Süleymanoğlu", "Zehra Güneş", "Eda Erdem", "Hakan Çalhanoğlu", "Kenan Sofuoğlu", "Rıza Kayaalp", "Mete Gazoz", "Lionel Messi", "Cristiano Ronaldo", "Diego Maradona", "Pelé", "Zinedine Zidane", "Usain Bolt", "Michael Jordan", "LeBron James", "Serena Williams", "Roger Federer", "Rafael Nadal", "Novak Djokovic", "Lewis Hamilton", "Michael Schumacher", "Muhammad Ali", "Mike Tyson", "Tiger Woods", "Simone Biles", "Kylian Mbappé", "Erling Haaland"],
  "Tarihî kişiler": ["Mustafa Kemal Atatürk", "Fatih Sultan Mehmet", "Kanuni Sultan Süleyman", "Mimar Sinan", "Mevlânâ", "Yunus Emre", "Nasreddin Hoca", "Piri Reis", "Hezarfen Ahmed Çelebi", "Evliya Çelebi", "Cleopatra", "Napolyon", "Julius Caesar", "Büyük İskender", "Kristof Kolomb", "Isaac Newton", "Marie Curie", "Nikola Tesla", "Thomas Edison", "William Shakespeare", "Mozart", "Beethoven", "Gandhi", "Martin Luther King", "Nelson Mandela", "Kraliçe Elizabeth", "Galileo Galilei", "Sokrates", "Aristoteles", "Konfüçyüs"],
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
        <p>Telefonu alnına koy, ekran arkadaşlarına baksın. Onlar ismi söylemeden ünlüyü anlatsın; bildiysen sağa, pas geçeceksen sola dokun. 60 saniye.</p>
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
