import { MatchWaiting } from "./MatchWaiting";
import { FloorPlan } from "./FloorPlan";
import { LaunchAvatar } from "./LaunchAvatar";
import { createPortal } from "react-dom";
import { AnswerStage } from "./AnswerStage";
import { useEffect, useRef, useState } from "react";
import {
  MessagesSquare,
  Users,
  MapPin,
  ArrowUp,
  ChevronDown,
  Shuffle,
  ArrowRight,
} from "lucide-react";
type Requester = (a: string, b: Record<string, unknown>) => Promise<any>;
type Answer = {
  id: string;
  question: string;
  text: string;
  visible: boolean;
  mine: boolean;
  sent: boolean;
};
const tasks = [
  [
    "problem solving",
    "Hangi sorunu birlikte çözebiliriz?",
    "Herkes bir sorun anlatsın. Birini seçin ve üç farklı çözüm bulun.",
    "Çözüm önerisi",
  ],
  [
    "build together",
    "Birlikte bir girişim kursanız ne yapardınız?",
    "En iyi yaptığınız işleri paylaşın. Bu yetenekleri tek bir iş fikrinde birleştirin.",
    "Ortak iş fikriniz",
  ],
  [
    "opportunity",
    "Birbirinize nasıl destek olabilirsiniz?",
    "Herkes bir ihtiyacını söylesin. Kimin ne zaman hangi adımı atacağını belirleyin.",
    "Somut bir yardımlaşma",
  ],
  [
    "perspective",
    "Yapay zekâ beş yılda en çok hangi mesleği değiştirecek?",
    "Sırayla görüşlerinizi paylaşın. Tek bir meslek ve bir gerekçe seçin.",
    "Ortak görüşünüz",
  ],
  [
    "discovery",
    "İş dışında sizi ne birleştiriyor?",
    "Hobilerinizden, alışkanlıklarınızdan ve sevdiğiniz yerlerden konuşun. Üç ortak nokta bulun.",
    "Ortak nokta",
  ],
  [
    "challenge",
    "10.000 TL ve 30 günle İzmir’de ne başlatırdınız?",
    "Kime ulaşacağınızı, ilk adımınızı ve bütçeyi nasıl kullanacağınızı belirleyin.",
    "Proje planınız",
  ],
];
const roles = [
  ["Başlatıcı", "İlk örneği sen ver ve sözü yanındakine bırak."],
  ["Birleştirici", "Fikirlerin ortak noktasını bul ve gruba öner."],
  ["Kolaylaştırıcı", "Henüz konuşmayanlara söz ver ve süreyi hatırlat."],
  ["Yazıcı", "Ortak cevabı özetle ve masanın onayıyla kaydet."],
];
type Seat = {
  duties: string[];
  prompts: string[];
  mine: number;
  cards: { text: string; share: boolean }[];
  progress: number[];
  pitch?: string;
  voteCount?: number;
  scoreRows?: number[][];
  cafe?: boolean;
  pictures?: Record<string, string>;
  project: string[];
  version: number;
  purpose?: string;
  comment?: string;
  writer?: string;
  writing: boolean;
  approved: boolean;
  approvedCount: number;
  task?: number;
  role?: number;
  swaps?: number;
  number: number;
  name: string;
  topic: string;
  members: {
    left?: boolean;
    participantId?: string;
    publicCode?: string;
    jobTitle?: string;
    intro?: string;
    name: string;
    arrived: boolean;
    seconds?: number;
  }[];
  solution: string;
  ratings: number[];
  rating?: number;
  here: boolean;
};
type Data = {
  waitingCount: number;
  auto?: { threshold: number } | null;
  guided: number;
  theme?: string;
  challenge: string;
  points: { name: string; info: string; capacity: number; active: boolean }[];
  ideal: number;
  poll: string;
  choice?: string;
  notes: { mine?: boolean; name: string; kind: string; text: string; at: number }[];
  workshopRound: number;
  groups: number;
  creations: {
    pitch?: string;
    voteCount?: number;
    cafe?: boolean;
    pictures?: Record<string, string>;
    project: string[];
    shared: { name: string; text: string; index: number }[];
    scores?: number[];
    average?: number;
    round: number;
    number: number;
    task: number;
    votes: number;
    mine: boolean;
    solution: string;
  }[];
  demo?: boolean;
  revision: number;
  mode: string;
  questions: string[];
  answers: Answer[];
  round: number;
  started: number;
  now: number;
  me?: { need: string; offer: string; interest: string };
  table?: Seat;
  contexts?: string[];
  nextTable?: Pick<Seat, "number" | "name" | "topic">;
  count: number;
  tables: Seat[];
  names: string[];
};
export function useEncounters(request: Requester, scope: string) {
  const ref = useRef(request);
  ref.current = request;
  const [data, set] = useState<Data>(),
    [error, err] = useState(""),
    [busy, lock] = useState(false);
  const quick = useRef(false);
  quick.current = !!data?.guided || !!data?.poll || (!!data?.table?.here && !!data.workshopRound);
  const seq = useRef(0),
    saving = useRef(false),
    reading = useRef<number | undefined>(undefined);
  async function run(op = "read", extra: Record<string, unknown> = {}) {
    if (!scope || saving.current || (op === "read" && reading.current !== undefined)) return false;
    const k = ++seq.current;
    if (op === "read") reading.current = k;
    if (op !== "read") {
      saving.current = true;
      lock(true);
    }
    try {
      const d = await ref.current("encounters", {
        op,
        revision: data?.revision,
        round: data?.round,
        seatNumber: data?.table?.number,
        ...extra,
      });
      if (k !== seq.current) return false;
      set(d);
      if (op !== "read" || !data) err("");
      return true;
    } catch (e) {
      if (k === seq.current) err(e instanceof Error ? e.message : "Bağlantıyı kontrol et");
      return false;
    } finally {
      if (reading.current === k) reading.current = undefined;
      if (k === seq.current) {
        saving.current = false;
        lock(false);
      }
    }
  }
  useEffect(() => {
    set(undefined);
    err("");
    saving.current = false;
    reading.current = undefined;
    lock(false);
    if (!scope) return;
    void run();
    let tick = 0;
    const timer = setInterval(() => {
      tick++;
      if (!document.hidden && (quick.current || scope === "admin" || tick % 4 === 0)) void run();
    }, 3000);
    return () => {
      seq.current++;
      clearInterval(timer);
    };
  }, [scope]);
  return {
    data,
    run,
    error,
    busy,
    picture: (pictureId: string) => ref.current("encounters", { op: "getPicture", pictureId }),
  };
}
type Props = { hub: ReturnType<typeof useEncounters> };
function Notice({ hub }: Props) {
  return hub.error ? <p role="alert">{hub.error}</p> : null;
}
export function Pool({ hub, demo }: Props & { demo: boolean }) {
  const [opened, show] = useState(
    () => new URLSearchParams(location.search).get("screen") === "answers",
  );
  const d = hub.data;
  if (!d) return <Notice hub={hub} />;
  if (d.guided)
    return (
      <section className="enc gold">
        <h2>Anket · {d.guided === 3 ? "En iyi kafe" : "Grup fikirleri"}</h2>
        {d.poll ? (
          <FinalPoll hub={hub} />
        ) : (
          <p>15 dakika sonunda sahneye gönderilen kafeleri burada puanlayabilirsin.</p>
        )}
        <Notice hub={hub} />
      </section>
    );
  const all = d.answers.filter((a) => a.visible),
    pending = d.answers.filter((a) => a.mine && !a.visible);
  return (
    <section className="enc gold">
      <h2>
        <MessagesSquare /> Anket · Cevap havuzu
      </h2>
      <FinalPoll hub={hub} />
      <p>Match’te birbirinize sorduğunuz sorular ve onaylanan anonim cevaplar.</p>
      {d.mode === "collect" && !d.me && (
        <strong>Five katılımı açık. Masanı bulmak için Five’a geç.</strong>
      )}
      {pending.map((a) => (
        <article key={a.id}>
          <small>Senin cevabın · Onay bekliyor</small>
          <b>{a.question}</b>
          <p>{a.text}</p>
          <button disabled={hub.busy} onClick={() => hub.run("approve", { answerId: a.id })}>
            İsimsiz paylaş
          </button>{" "}
          <button onClick={() => hub.run("remove", { answerId: a.id })}>Sil</button>
        </article>
      ))}
      <button onClick={() => show(true)}>Grafikleri gör · {all.length}</button>
      {opened && <AnswerStage data={{ ...d, demo }} close={() => show(false)} />}
      {all
        .filter((a) => a.mine)
        .map((a) => (
          <button key={a.id} onClick={() => hub.run("remove", { answerId: a.id })}>
            Geri çek · {a.text}
          </button>
        ))}
      <Notice hub={hub} />
    </section>
  );
}
export function Cards({
  hub,
  group,
}: Props & {
  group: {
    id: string;
    members: { participantId: string; isCurrentUser?: boolean; name: string }[];
  };
}) {
  const [index, next] = useState(0),
    [text, write] = useState(""),
    [to, pick] = useState(""),
    [ok, done] = useState(false);
  const drafts = useRef(new Map<string, string>());
  const d = hub.data;
  if (!d) return null;
  const people = group.members.filter((m) => !m.isCurrentUser);
  const mine = Math.max(
    0,
    group.members.findIndex((m) => m.isCurrentUser),
  );
  const questionAt = (step: number, peer: string) => {
    const slot = Math.max(
      0,
      people.findIndex((m) => m.participantId === peer),
    );
    return d.questions[(mine * people.length + slot + step) % d.questions.length];
  };
  const q = questionAt(index, to);
  return (
    <details className="enc meet-cards">
      <summary>Tanışma kartları · {d.questions.length} soru</summary>
      <p>Arkadaşını seç ve karttaki soruyu sor. Yazdığın cevap onun onayıyla anonim paylaşılır.</p>
      <select
        aria-label="Kime soruyorsun?"
        disabled={hub.busy}
        value={to}
        onChange={(e) => {
          drafts.current.set(to + ":" + q, text);
          pick(e.target.value);
          done(false);
          write(drafts.current.get(e.target.value + ":" + questionAt(index, e.target.value)) || "");
        }}
      >
        <option value="">Grup arkadaşını seç</option>
        {people.map((m) => (
          <option key={m.participantId} value={m.participantId}>
            {m.name}
          </option>
        ))}
      </select>
      <article>
        <small>
          Kart {d.questions.indexOf(q) + 1} / {d.questions.length}
        </small>
        <h3>{q}</h3>
        <textarea
          aria-label="Arkadaşının cevabı"
          disabled={!to || hub.busy}
          maxLength={220}
          placeholder="Cevabı buraya yaz"
          value={text}
          onChange={(e) => {
            write(e.target.value);
            done(false);
          }}
        />
        <div className="enc-row">
          <button
            disabled={hub.busy || !to || !text.trim()}
            onClick={async () => {
              if (await hub.run("answer", { groupId: group.id, to, question: q, text })) {
                done(true);
                drafts.current.delete(to + ":" + q);
                write("");
              }
            }}
          >
            Onaya gönder
          </button>
          {d.questions.length > 1 && (
            <button
              disabled={hub.busy}
              onClick={() => {
                drafts.current.set(to + ":" + q, text);
                const j = (index + 1) % d.questions.length;
                next(j);
                write(drafts.current.get(to + ":" + questionAt(j, to)) || "");
                done(false);
              }}
            >
              Sonraki kart →
            </button>
          )}
        </div>
        {ok && <p role="status">Gönderildi. Arkadaşın My Space’ten onaylayabilir.</p>}
      </article>
      <Notice hub={hub} />
    </details>
  );
}
function Clock({ data: d }: { data: Data }) {
  const [now, tick] = useState(Date.now());
  const offset = useRef(d.now - Date.now());
  useEffect(() => {
    const i = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const elapsed = Math.max(0, Math.floor((now + offset.current - d.started) / 1000)),
    left = Math.max(0, (elapsed < 90 ? 90 : 810) - elapsed);
  if (d.guided) {
    const secs = Math.max(0, 1200 - elapsed);
    return (
      <b>
        {secs
          ? String(Math.floor(secs / 60)).padStart(2, "0") +
            ":" +
            String(secs % 60).padStart(2, "0")
          : "Süre doldu"}
      </b>
    );
  }
  if (d.workshopRound) {
    const remain = Math.max(0, 300 - elapsed);
    return (
      <div className="five-time">
        <b>
          {String(Math.floor(remain / 60)).padStart(2, "0")}:{String(remain % 60).padStart(2, "0")}
        </b>
        <span>
          {elapsed < 30
            ? "Görevi keşfedin"
            : elapsed < 90
              ? "Herkes konuşsun"
              : elapsed < 270
                ? "Birlikte üretin"
                : remain
                  ? "Sonucu kaydedin"
                  : "Süre doldu · sonucu kaydedin"}
        </span>
        <progress max={300} value={300 - remain} />
      </div>
    );
  }
  return (
    <strong>
      {elapsed < 90 ? "Masana geç" : left ? "Çözüm süresi" : "Süre doldu"} · {Math.floor(left / 60)}
      :{String(left % 60).padStart(2, "0")}
    </strong>
  );
}
export function Round({ hub, faces }: Props & { faces?: Faces }) {
  const d = hub.data,
    t = d?.table;
  if (!d)
    return (
      <section className="enc">
        <Notice hub={hub} />
        <button onClick={() => hub.run()}>Masaları yenile</button>
      </section>
    );
  if (d.poll)
    return (
      <section className="enc lilac">
        <FinalPoll hub={hub} />
        <Notice hub={hub} />
      </section>
    );
  if (d.guided) return <Guided key={t?.number} hub={hub} faces={faces} />;
  return (
    <section className="enc lilac">
      <h2>
        <Users /> Five <small>{d.count} katılımcı</small>
      </h2>
      {d.mode === "collect" && d.me ? (
        <p role="status">
          {d.auto
            ? `Five’a katıldın. ${d.count} / ${d.auto.threshold} kişi · ${d.auto.threshold} kişiye ulaşınca takımlar otomatik kurulacak ve takımın burada görünecek.`
            : `Five’a katıldın. ${d.count} kişi hazır · Organizatör masaları oluşturduğunda grubun ve buluşma noktan burada görünecek.`}
        </p>
      ) : d.mode === "collect" ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await hub.run("join", Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          <p>Üç kısa cevapla sana uygun masayı bulalım. Problemin masanın konusu olabilir.</p>
          {(
            [
              ["need", "Hangi problemi çözmeye çalışıyorsun?"],
              ["offer", "Hangi konuda yardımcı olabilirsin?"],
              ["interest", "Neyi konuşmak istersin?"],
            ] as const
          ).map(([k, q]) => (
            <label key={k}>
              {q}
              <input name={k} required maxLength={150} defaultValue={d.me?.[k]} />
            </label>
          ))}
          <button disabled={hub.busy}>{d.me ? "Cevapları güncelle" : "Tura katıl"}</button>
          {d.me && (
            <>
              <p>Katıldın. Tur başlayınca masan burada görünecek.</p>
              <button type="button" onClick={() => hub.run("withdraw")}>
                Katılımı iptal et
              </button>
            </>
          )}
        </form>
      ) : t ? (
        <article key={d.round}>
          <small>
            Tur {d.workshopRound ? d.workshopRound + "/2" : d.round} · Grup{" "}
            {String(t.number).padStart(2, "0")} · {t.members.length} kişi
          </small>
          <h2>
            <MapPin />
            {t.name}
          </h2>

          <div className="five-topic">
            <small>Buluşma notu</small>
            <h3>{t.topic}</h3>
          </div>
          <Clock data={d} />
          <div className="five-members">
            {t.members.map((m, i) => (
              <span key={i}>
                {m.arrived ? "✓ " : ""}
                {m.name}
              </span>
            ))}
          </div>
          {t.task != null && (
            <section className="five-brief">
              <small>{tasks[t.task][0]}</small>
              <h2>{tasks[t.task][1]}</h2>
              <p>{tasks[t.task][2]}</p>
              <div className="five-topic">
                <small>Rol önerisi · {roles[t.role!][0]}</small>
                <p>{roles[t.role!][1]}</p>
              </div>
            </section>
          )}
          {!t.here ? (
            <button disabled={hub.busy} onClick={() => hub.run("arrive")}>
              Masadayım
            </button>
          ) : (
            <>
              {t.task != null && <Room hub={hub} />}
              {t.task != null ? (
                t.solution ? (
                  <div className="five-topic">
                    <small>Birlikte ürettiniz</small>
                    <p style={{ whiteSpace: "pre-line" }}>{t.solution}</p>
                  </div>
                ) : (
                  <form
                    key={t.swaps}
                    onSubmit={(e) => {
                      e.preventDefault();
                      void hub.run("solve", {
                        swaps: t.swaps,
                        outputs: new FormData(e.currentTarget).getAll("output"),
                      });
                    }}
                  >
                    {Array.from({ length: [0, 4].includes(t.task) ? 3 : 1 }, (_, i) => (
                      <label key={i}>
                        {tasks[t.task!][3]} {[0, 4].includes(t.task!) ? i + 1 : ""}
                        <textarea name="output" required maxLength={180} rows={2} />
                      </label>
                    ))}
                    <small>
                      Masadan bir kişinin kaydetmesi yeterli. Cevabınız sahnede paylaşılabilir.
                    </small>
                    <button disabled={hub.busy}>Onayla ve sahneye gönder</button>
                    <button
                      type="button"
                      disabled={hub.busy}
                      onClick={() => {
                        if (
                          confirm(
                            "Tüm masanın görevi değişecek. Taslaklar silinecek. Devam edilsin mi?",
                          )
                        )
                          void hub.run("swap", { swaps: t.swaps });
                      }}
                    >
                      Başka bir görev dene
                    </button>
                  </form>
                )
              ) : (
                <>
                  {t.solution ? (
                    <p>Çözüm · {t.solution}</p>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void hub.run("solve", {
                          solution: new FormData(e.currentTarget).get("solution"),
                        });
                      }}
                    >
                      <textarea
                        name="solution"
                        required
                        maxLength={300}
                        placeholder="Birlikte bulduğunuz çözüm"
                      />
                      <button disabled={hub.busy}>Çözümü kaydet</button>
                    </form>
                  )}
                  <p>Bu masa sana ne kadar faydalı oldu?</p>
                  <div className="enc-row">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        aria-label={rating + " yıldız"}
                        disabled={hub.busy}
                        onClick={() => hub.run("rate", { rating })}
                      >
                        {rating <= (t.rating || 0) ? "★" : "☆"}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
          {d.nextTable && (
            <div className="five-topic upcoming">
              <small>Sonraki tur · Grup {d.nextTable.number}</small>
              <h3>{d.nextTable.name}</h3>
              <p>{d.nextTable.topic}</p>
            </div>
          )}
        </article>
      ) : (
        <p>Bu turda masan yok. Yeni katılım açıldığında buradan katılabilirsin.</p>
      )}
      <Notice hub={hub} />
    </section>
  );
}
export function Organizer({ request }: { request: Requester }) {
  const hub = useEncounters(request, "admin"),
    d = hub.data;
  const [rows, update] = useState<
      { id: string; displayName?: string; discussion?: string; title: string; code: string }[]
    >([]),
    [message, notify] = useState("");
  async function refresh(id?: string, displayName?: string, discussion?: string) {
    try {
      const r = await fetch("/api/admin/event-products/five", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          event: "19-aralik-2026",
          action: id ? "renameTable" : "tableNames",
          id,
          displayName,
          discussion,
        }),
      });
      if (!r.ok) throw Error(await r.text());
      update(await r.json());
      notify(id ? "Masa adı kaydedildi." : "");
    } catch (e) {
      notify(String(e));
    }
  }
  useEffect(() => {
    void refresh();
  }, []);

  const [opened, show] = useState(false);
  const [workshop, enable] = useState(false),
    [stage, project] = useState(false);
  const [anchor, toggle] = useState(false);
  if (!d)
    return (
      <div className="enc">
        Panel yükleniyor…
        <Notice hub={hub} />
      </div>
    );
  const ops = [
    ["collect", "Katılımı aç"],
    ["start", d.round ? "Yeni tur başlat" : "Masaları ata"],
    ["balance", "Gelenleri yeniden dağıt"],
    ["manual", "Serbest masalara dön"],
  ];
  const voteControl = d.poll !== "closed" && d.creations.length > 0 && !!d.workshopRound && (
    <button
      disabled={hub.busy}
      onClick={() => {
        if (d.poll === "open") void hub.run("closeVote");
        else if (
          confirm(
            `${d.tables.filter((t) => !t.solution).length} grup henüz teslim etmedi. Yeni sonuç gönderimi duracak. Final oylaması açılsın mı?`,
          )
        )
          void hub.run("openVote");
      }}
    >
      {d.poll === "open" ? "Oylamayı kapat" : "Final oylamasını aç"}
    </button>
  );
  return (
    <section className="enc lilac">
      {d.tables.some((t) => t.cafe) && <CafeScores data={d} />}
      <button onClick={() => show(true)}>Cevap havuzunu sahneye yansıt</button>
      {opened && <AnswerStage data={d} close={() => show(false)} />}
      <h2>Five · Masa yönetimi</h2>
      <Locations hub={hub} key={d.revision} />
      {(d.mode === "collect" || (d.mode === "manual" && !d.guided) || (d.guided > 0 && d.guided < 3)) && (
        <form
          key={d.guided}
          onSubmit={(e) => {
            e.preventDefault();
            if (!d.guided || confirm("Gruplar değişecek. Yeni tur başlasın mı?"))
              void hub.run("guided", {
                cafe: true,
                theme: new FormData(e.currentTarget).get("theme"),
                challenge: new FormData(e.currentTarget).get("challenge"),
              });
          }}
        >
          <h3>Five · Masaları oluştur · 20 dk</h3>
          {!d.guided && (
            <>
              <label>
                Five ana konusu
                <input name="theme" required maxLength={80} defaultValue="Kendi kafeni tasarla" />
              </label>
              <label>
                Five ortak sorusu
                <textarea
                  name="challenge"
                  maxLength={200}
                  required
                  defaultValue="İnsanlar sizin kafenize neden gelir ve hangi özel ürün için geri döner?"
                />
              </label>
            </>
          )}
          {d.guided > 0 && (
            <button disabled={hub.busy}>
              {["Match · Keşfet", "Match · Bağ kur", "Five · Birlikte üret"][d.guided]} turunu başlat
            </button>
          )}
          {!d.guided && (
            <button
              type="button"
              className="ls-primary"
              disabled={hub.busy || d.count < 3}
              onClick={(e) => {
                const form = new FormData(e.currentTarget.form!);
                if (confirm(`${d.count} kişi gruplara atanacak. Masalar oluşturulsun mu?`))
                  void hub.run("launch", { theme: form.get("theme"), challenge: form.get("challenge") });
              }}
            >
              Masaları oluştur · {d.count} kişi Five’da
            </button>
          )}
          {!d.guided && (
            <button
              type="button"
              disabled={hub.busy}
              onClick={(e) => {
                const form = new FormData(e.currentTarget.form!);
                void hub.run("auto", { threshold: 40, theme: form.get("theme"), challenge: form.get("challenge") });
              }}
            >
              {d.auto ? `Otomatik başlatma açık · ${d.count} / ${d.auto.threshold}` : "Five’ı otomatik başlat · 40 kişide takımlar kurulsun"}
            </button>
          )}
        </form>
      )}
      {d.guided === 3 && (
        <article>
          <h3>
            {d.tables.some((t) => t.cafe) ? "Five · Kafe sunumları" : "Anket · Grup fikirleri"}
          </h3>
          <p>
            {d.tables.filter((t) => t.solution).length} / {d.tables.length} grup hazır
          </p>
          {d.tables.map((t) => (
            <details key={t.number}>
              <summary>
                {t.number} · {t.project[0] || t.name} · {t.solution || "Taslak"}{" "}
                {t.cafe &&
                  " · " +
                    Object.keys(t.pictures || {}).length +
                    " görsel · " +
                    (t.voteCount || 0) +
                    " oy"}
              </summary>
              <Project cafe={t.cafe} values={t.project} />
              {t.cafe && (
                <>
                  <Gallery hub={hub} item={t} />
                  {t.pitch && <p>“{t.pitch}”</p>}
                  {t.writer && <p>Not tutucu · {t.writer}</p>}
                  {t.members.map((m, i) => (
                    <p key={i}>
                      {m.name} · {t.duties[i]}
                    </p>
                  ))}
                </>
              )}
              {t.solution && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void hub.run("comment", {
                      number: t.number,
                      text: new FormData(e.currentTarget).get("comment"),
                    });
                  }}
                >
                  <label>
                    Moderatör notu · yalnızca yönetici
                    <textarea name="comment" defaultValue={t.comment} maxLength={500} />
                  </label>
                  <button disabled={hub.busy}>Notu kaydet</button>
                  {t.comment && <p>{t.comment}</p>}
                </form>
              )}
            </details>
          ))}
        </article>
      )}
      {voteControl}
      <button onClick={() => project(true)}>Üretimleri sahneye yansıt</button>
      <a className="ls-secondary" href="/19-aralik-five" target="_blank" rel="noreferrer">Five sonuç ekranı ↗</a>
      {stage &&
        createPortal(
          <section className="answer-stage five-stage" data-guided={!!d.guided}>
            <header>
              <button onClick={() => project(false)}>Kapat</button>
              {voteControl}
              <strong>five. {d.demo ? "· DEMO" : ""}</strong>
            </header>
            {!d.guided && <h1>Bu gece birlikte ürettik</h1>}
            <div className="five-stats">
              {[
                [d.count, "Katılımcı"],
                [d.groups, "Masa oturumu"],
                [d.creations.length, "Tamamlanan görev"],
                [d.creations.filter((c) => [1, 5].includes(c.task)).length, "İş fikri ve proje"],
              ].map(([v, k]) => (
                <div key={k}>
                  <b>{v}</b>
                  {k}
                </div>
              ))}
            </div>
            {!d.creations.length && <p>İlk ortak cevap bekleniyor.</p>}
            {d.poll === "closed" && d.tables.some((t) => t.cafe) && <CafeScores data={d} />}
            <FinalPoll hub={hub} stage />
          </section>,
          document.body,
        )}
      <details>
        <summary>Serbest masalar · {rows.length}</summary>
        <button onClick={() => refresh()}>Listeyi yenile</button>
        {rows.map((t) => (
          <form
            key={t.id}
            onSubmit={(e) => {
              e.preventDefault();
              const fields = new FormData(e.currentTarget);
              void refresh(t.id, String(fields.get("name")), String(fields.get("discussion")));
            }}
          >
            <label>
              {t.code} · {t.title}
              <input
                name="name"
                required
                maxLength={40}
                placeholder="Masa adı"
                defaultValue={t.displayName}
              />
            </label>
            <label>
              Konuşma konusu
              <textarea
                name="discussion"
                maxLength={240}
                defaultValue={t.discussion || ""}
                rows={2}
              />
            </label>
            <button>Masayı kaydet</button>
          </form>
        ))}
        {message}
      </details>
      <article>
        <small>
          {{ manual: "Serbest masalar", collect: "Katılım açık", active: "Tur aktif" }[d.mode]} ·{" "}
          {d.count} kişi
        </small>
        {d.mode === "collect" && (
          <label>
            <input type="checkbox" checked={workshop} onChange={(e) => enable(e.target.checked)} />{" "}
            Görev kartlarıyla başlat
          </label>
        )}
        {d.guided ? (
          <p>Tur {d.guided}/3 · Her turu sen başlatırsın. Süre dolunca yanıtlar korunur.</p>
        ) : d.workshopRound || (d.mode === "collect" && workshop) ? (
          <p>
            Hedef {d.ideal} kişi · 2 tur × 5 dakika. Her turu sen başlatırsın. Süre bitince sonuçlar
            kaydedilebilir.
          </p>
        ) : (
          <p>
            Katılımı açınca Five’da üç soru görünür. Masaları atadığında 90 saniyelik yerleşme ve 12
            dakikalık çözüm süresi başlar. Yeni tur tüm kayıtlıları, yeniden dağıtma yalnızca masaya
            gelenleri kullanır.
          </p>
        )}
        {d.mode === "active" && <Clock key={d.round} data={d} />}
        {!d.workshopRound && d.round > 0 && (
          <label>
            <input type="checkbox" checked={anchor} onChange={(e) => toggle(e.target.checked)} />{" "}
            Yeni turda her masada iki kişiyi sabit tut (önizlemedeki dağılım değişir)
          </label>
        )}
        <div className="enc-row">
          {ops
            .filter(
              ([op]) =>
                !(d.workshopRound && op === "balance") &&
                !((d.guided || d.workshopRound === 2) && op === "start"),
            )
            .map(([op, label]) => (
              <button
                key={op}
                disabled={
                  hub.busy ||
                  op === d.mode ||
                  (op === "balance" && (d.mode !== "active" || d.now - d.started < 90000)) ||
                  (op === "start" && (!!d.poll || d.mode === "manual" || d.count < 2))
                }
                onClick={() => {
                  if (confirm(label + "?"))
                    void hub.run(op, { anchor: !d.workshopRound && anchor, workshop });
                }}
              >
                {label}
              </button>
            ))}
        </div>
        <Notice hub={hub} />
        {d.tables.length > 0 && (
          <h3>
            Tur {d.round} ·{" "}
            {d.tables.reduce((n, t) => n + t.members.filter((m) => m.arrived).length, 0)} kişi
            masada
          </h3>
        )}
        {d.tables.map((t) => (
          <details key={t.number}>
            <summary>
              {t.number} · {t.name} — {t.members.filter((m) => m.arrived).length}/{t.members.length}
            </summary>
            <b>{t.topic}</b>
            {d.guided ? (
              <p>{d.guided === 3 ? d.challenge : "Match · tanışma kartları"}</p>
            ) : (
              t.task != null && <p>{tasks[t.task][1]}</p>
            )}
            {t.members.map((m, i) => (
              <p key={i}>
                {m.arrived ? "✓" : "○"} {m.name} {m.seconds != null && m.seconds + " sn"}
              </p>
            ))}
            <p>{t.solution}</p>
            {d.guided ? (
              <small>{t.progress.join(" · ")} kart tamamlandı</small>
            ) : (
              <>Puanlar · {t.ratings.join(", ") || "—"}</>
            )}
          </details>
        ))}
      </article>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget),
            lines = (k: string) =>
              String(form.get(k))
                .split("\n")
                .map((t) => t.trim())
                .filter(Boolean);
          if (
            await hub.run("settings", {
              names: lines("names"),
              contexts: lines("names").map((_, i) => String(form.get("topic" + i) ?? "")),
              questions: lines("questions"),
            })
          )
            notify("Ayarlar kaydedildi.");
        }}
      >
        <label>
          Five · Her satıra bir buluşma noktası
          <textarea rows={6} name="names" required defaultValue={d.names.join("\n")} />
        </label>
        <details>
          <summary>Masa konuları · {d.names.length}</summary>
          <p>
            Konular masa numarasına bağlıdır. Yeni masa eklediğinde önce adını kaydet. Boş
            bırakırsan katılımcının ihtiyacı gösterilir.
          </p>
          {d.names.map((name, i) => (
            <label key={i}>
              {i + 1} · {name}
              <textarea
                rows={2}
                maxLength={240}
                name={"topic" + i}
                defaultValue={d.contexts?.[i] || ""}
                placeholder="Bu masada ne konuşulacak?"
              />
            </label>
          ))}
        </details>
        <label>
          Match · Her satıra bir soru kartı
          <textarea rows={5} name="questions" required defaultValue={d.questions.join("\n")} />
        </label>
        <button disabled={hub.busy}>Ayarları kaydet</button>
        <p role="status">{message}</p>
      </form>
      <h3>Yayındaki cevaplar</h3>
      {d.answers.map((a) => (
        <article key={a.id}>
          <small>{a.question}</small>
          <p>{a.text}</p>
          <button onClick={() => hub.run("hide", { answerId: a.id })}>Kaldır</button>
        </article>
      ))}
    </section>
  );
}

function Room({ hub }: Props) {
  const d = hub.data!;
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [d.notes.at(-1)?.at]);
  return (
    <section className="five-topic five-room">
      <h3>Masa sohbeti</h3>
      <small>Yalnızca bu turdaki grubun görür. Rolünü ve nasıl katkı vereceğini yaz.</small>
      <div ref={box} role="log">
        {d.notes.map((m, i) => (
          <div key={i}>
            <small>
              {m.name} · {m.kind} ·{" "}
              {new Date(m.at).toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit" })}
            </small>
            <p>{m.text}</p>
          </div>
        ))}
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          if (await hub.run("note", Object.fromEntries(new FormData(f)))) f.reset();
        }}
      >
        <select aria-label="Mesaj türü" name="kind">
          {["Rolüm", "Yapabilirim", "Fikrim var", "Problem", "Not"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <input
          name="text"
          required
          maxLength={300}
          placeholder="Grubuna yaz…"
          aria-label="Grubuna yaz"
          disabled={hub.busy}
        />
        <button disabled={hub.busy}>Gönder</button>
      </form>
    </section>
  );
}
function FinalPoll({ hub, stage = false }: Props & { stage?: boolean }) {
  const d = hub.data!;
  if (!stage && !d.poll) return null;
  if (d.guided) return <Showcase hub={hub} stage={stage} />;
  const total = d.creations.reduce((sum, c) => sum + c.votes, 0);
  return (
    <section className="five-final">
      <h2>Hangi fikrin hayata geçmesini isterdin?</h2>
      <p>
        {d.poll === "open" ? "Oylama açık" : d.poll ? "Oylama bitti" : "Ön izleme"} · {total} oy
      </p>
      {!stage && d.poll === "open" && (
        <small>Başka bir grubun fikrine oy ver. Seçimini değiştirebilirsin.</small>
      )}
      <div className="five-wall">
        {[...d.creations]
          .sort((a, b) => (stage || d.poll === "closed" ? b.votes - a.votes : 0))
          .map((c) => {
            const key = c.round + "-" + c.number,
              selected = d.choice === key;
            return (
              <div key={key} data-choice={selected}>
                <small>
                  Tur {c.round} · Grup {c.number} · {tasks[c.task][0]}
                </small>
                <p style={{ whiteSpace: "pre-line" }}>{c.solution}</p>
                <div className="vote-meter">
                  <progress aria-label="Oy oranı" value={c.votes} max={total || 1} />
                  <b>
                    {c.votes} oy · %{Math.round((c.votes * 100) / (total || 1))}
                  </b>
                </div>
                {!stage && d.poll === "open" && (
                  <button
                    disabled={hub.busy || selected || c.mine}
                    onClick={() => hub.run("vote", { voteRound: c.round, number: c.number })}
                  >
                    {c.mine ? "Senin grubun" : selected ? "✓ Oy verdin" : "Oy ver"}
                  </button>
                )}
              </div>
            );
          })}
      </div>
    </section>
  );
}
function Locations({ hub }: Props) {
  const d = hub.data!;
  const [rows, set] = useState(d.points);
  return (
    <details>
      <summary>Buluşma noktaları · {rows.length}</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void hub.run("points", {
            ideal: Number(new FormData(e.currentTarget).get("ideal")),
            points: rows,
          });
        }}
      >
        <label>
          Hedef grup boyutu
          <select name="ideal" defaultValue={d.ideal}>
            {[4, 5, 6].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <p>
          Aynı noktada birkaç grup buluşabilir. Kapasiteyi kişi sayısıyla gir. 0 sınırsızdır.
          Değişiklik için katılımı aç.
        </p>
        {rows.map((r, i) => {
          const update = (v: Partial<typeof r>) =>
            set(rows.map((x, j) => (i === j ? { ...x, ...v } : x)));
          return (
            <fieldset key={i} disabled={d.mode === "active"}>
              <label>
                Nokta {i + 1}
                <input
                  required
                  maxLength={50}
                  value={r.name}
                  onChange={(e) => update({ name: e.target.value })}
                />
              </label>
              <label>
                Tarif
                <input
                  maxLength={180}
                  value={r.info}
                  onChange={(e) => update({ info: e.target.value })}
                />
              </label>
              <label>
                Kapasite
                <input
                  type="number"
                  min={0}
                  max={5000}
                  value={r.capacity}
                  onChange={(e) => update({ capacity: Number(e.target.value) })}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={r.active}
                  onChange={(e) => update({ active: e.target.checked })}
                />{" "}
                Aktif
              </label>
              <button type="button" onClick={() => set(rows.filter((x) => x !== r))}>
                Kaldır
              </button>
            </fieldset>
          );
        })}
        {d.mode !== "active" && (
          <>
            <button
              type="button"
              onClick={() => set([...rows, { name: "", info: "", capacity: 0, active: true }])}
            >
              + Nokta ekle
            </button>
            <button disabled={hub.busy}>Noktaları kaydet</button>
          </>
        )}
      </form>
    </details>
  );
}
const cafeFields = [
  "Ekibinizin adı",
  "Kafenizin adı",
  "Kafenin konsepti ve görünümü",
  "İmza ürününüz ve onu özel kılan şey",
];
const slots = { logo: "Logo", space: "Mekân", product: "Özel ürün" };
// Pictures never change for an id: keep each one once per phone.
const pictureCache = new Map<string, string>();
function Picture({ hub, id, label }: Props & { id: string; label: string }) {
  // Once voting starts, submitted pictures come from the public, CDN-cached image URL
  // instead of a full Five state read per picture per phone.
  const shared = !!hub.data?.poll && location.pathname.startsWith("/19-aralik-event");
  const [src, set] = useState(() =>
    shared ? `/api/event-products/five-stage?event=19-aralik-2026&picture=${id}` : pictureCache.get(id) || "",
  );
  useEffect(() => {
    if (shared || pictureCache.has(id)) return;
    let active = true;
    hub
      .picture(id)
      .then((r) => {
        if (r.image) pictureCache.set(id, r.image);
        if (active) set(r.image);
      })
      .catch(() => {
        if (active) set("error");
      });
    return () => {
      active = false;
    };
  }, [id]);
  return src === "error" ? (
    <span>Görsel yüklenemedi</span>
  ) : src ? (
    <img src={src} alt={label} loading="lazy" decoding="async" onError={() => set("error")} />
  ) : (
    <span>Yükleniyor…</span>
  );
}
function Gallery({
  hub,
  item,
  edit = false,
}: Props & { item: { pictures?: Record<string, string> }; edit?: boolean }) {
  const [status, show] = useState("");
  async function upload(file: File, slot: string) {
    show("Hazırlanıyor…");
    try {
      const image = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const ratio = Math.min(1, 800 / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * ratio));
      canvas.height = Math.max(1, Math.round(image.height * ratio));
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();
      let data = canvas.toDataURL("image/jpeg", 0.82);
      for (let q = 0.7; data.length > 180000 && q > 0.1; q -= 0.12)
        data = canvas.toDataURL("image/jpeg", q);
      show(
        (await hub.run("picture", { slot, image: data }))
          ? ""
          : "Yükleme tamamlanamadı. Tekrar dene.",
      );
    } catch {
      show("Görsel açılamadı. JPEG veya PNG dene.");
    }
  }
  return (
    <>
      <div className="cafe-gallery">
        {Object.entries(slots).map(([slot, label]) => {
          const id = item.pictures?.[slot];
          return id || edit ? (
            <label key={slot}>
              {id && <Picture key={id} id={id} label={label} hub={hub} />}
              {label}
              {edit && (
                <>
                  <b>{id ? "Değiştir" : "+ Ekle"}</b>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={hub.busy || status === "Hazırlanıyor…"}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void upload(file, slot);
                      e.target.value = "";
                    }}
                  />
                </>
              )}
            </label>
          ) : null;
        })}
      </div>
      {status && <p role="status">{status}</p>}
    </>
  );
}
const personal = [
  "Bu sorundan en çok kim etkileniyor?",
  "Sence asıl engel ne?",
  "Nasıl bir çözüm öneriyorsun?",
  "Fikrini küçük ölçekte nasıl denersin?",
];
const fields = [
  "Grubunuzun adı ne?",
  "Fikrinize bir isim verin",
  "Hangi soruna odaklandınız?",
  "Çözümünüz nasıl çalışıyor?",
  "Neden bu fikri seçtiniz?",
  "Bu fikir kimin için?",
  "Yarın atacağınız ilk adım ne?",
];
function Guided({ hub, faces }: Props & { faces?: Faces }) {
  // Hooks stay above every early return below.
  const [sendPromptClosed, closeSendPrompt] = useState(false);
  const d = hub.data!,
    t = d.table;
  useEffect(() => {
    if (t)
      document
        .querySelector(
          (t.here || d.guided === 3) && (t.cards.length || t.project.length)
            ? ".enc.guide > form, .enc.guide > article"
            : ".enc.guide",
        )
        ?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [d.round, t?.here, t?.cards.length, t?.project.length]);
  if (!t && d.guided < 3 && d.me)
    return (
      <>
        <MatchWaiting
          busy={hub.busy}
          refresh={() => void hub.run()}
          message={`Havuzda ${d.waitingCount ?? 1} kişi var. Yeni bir üçlü oluştuğunda grubun otomatik olarak burada görünecek.`}
        />
        <Notice hub={hub} />
      </>
    );
  if (!t && d.guided < 3)
    return (
      <section className="enc guide">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void hub.run("join", Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          <h2>Match’e katıl</h2>
          {[
            ["need", "Ne arıyorsun?"],
            ["offer", "Nasıl destek olabilirsin?"],
            ["interest", "Neye ilgi duyuyorsun?"],
          ].map(([name, q]) => (
            <label key={name}>
              {q}
              <input required name={name} maxLength={150} />
            </label>
          ))}
          <button disabled={hub.busy}>Grubumu bul</button>
        </form>
        <Notice hub={hub} />
      </section>
    );
  if (!t && d.guided === 3 && !d.poll)
    return (
      <>
        <MatchWaiting
          busy={hub.busy}
          refresh={() => void hub.run(d.me ? "read" : "join", {})}
          message={
            d.me
              ? `Yeni takım kuruluyor. Havuzda ${d.waitingCount ?? 1} kişi var; 3 kişi olunca takımın burada görünecek.`
              : "Five’a katılıyorsun…"
          }
        />
        <Notice hub={hub} />
      </>
    );
  if (!t) return <section className="enc">Bu tur için etkinlik ekibine ulaş.</section>;
  const five = d.guided === 3;
  const labels = t.cafe ? cafeFields : fields;
  // Cafe teams first ask each teammate one get-to-know question (like Match), then build the cafe.
  const questions = five
    ? t.cafe
      ? t.members
          .filter((_, i) => i !== t.mine)
          .map((m, i) => m.name + " · " + ((t.prompts || [])[i * 2] || "Kendini kısaca tanıtır mısın?"))
      : personal
    : t.members
        .filter((_, i) => i !== t.mine)
        .flatMap((m, i) =>
          (t.prompts || []).slice(i * 2, i * 2 + 2).map((q) => m.name + " · " + q),
        );
  // The note-taker goes straight to the cafe fields; teammates still do the intro questions.
  const own = t.cards.length < questions.length && !t.solution && !(t.cafe && t.writing);
  const idx = own ? t.cards.length : t.project.length,
    prompts = own ? questions : labels;
  return (
    <section className="enc guide" data-five={five}>
      <div className="guide-head">
        <strong>
          {["", "Match · Keşfet", "Match · Bağ kur", "Five · Birlikte üret"][d.guided]}
        </strong>
      </div>
      {five && (
        <aside className="five-theme">
          <small>TÜM MASALARIN ORTAK KONUSU</small>
          <h2>
            {d.theme ||
              (d.challenge.startsWith("Bu gece tanışan")
                ? "Tanışmadan birlikte üretmeye"
                : "Birlikte çözüm üretme")}
          </h2>
          <p>{d.challenge}</p>
          <span>Her masa bu soruya kendi çözümünü geliştirecek.</span>
        </aside>
      )}
      <TeamPanel t={t} five={five} faces={faces} phase={d.guided} />
      <GroupChat hub={hub} />
      {!t.here && (
        <button className="found-team" disabled={hub.busy} onClick={() => hub.run("arrive")}>
          Grubumu buldum
        </button>
      )}
      {(t.here || five) && (
        <>
          {t.cafe && (
            <article className="cafe-team">
              <strong>Ekibin rolleri</strong>
              {t.members.map((m, i) => (
                <p key={i}>
                  {m.name}
                  <b>{t.duties[i] || "Rol seçiyor"}</b>
                </p>
              ))}
              {!t.solution && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void hub.run("duty", { text: new FormData(e.currentTarget).get("role") });
                  }}
                >
                  <input
                    name="role"
                    aria-label="Masadaki rolün"
                    defaultValue={t.duties[t.mine]}
                    required
                    maxLength={55}
                    placeholder="Örn. barista, tasarımcı"
                  />
                  <button disabled={hub.busy}>Rolümü kaydet</button>
                </form>
              )}
            </article>
          )}
          {five && !t.solution && (
            <article className="scribe">
              <strong>
                {t.writer ? "Not tutucu · " + t.writer : "Masada bir not tutucu seçin"}
              </strong>
              <p>Rolleri birlikte paylaşın. Bir kişi ortak fikri kaydedip sahneye göndersin.</p>
              <button
                disabled={hub.busy}
                onClick={() => {
                  if (t.writing) void hub.run("release");
                  else if (
                    !t.writer ||
                    confirm("Masayla anlaştıysan notları devral. Kaydedilen cevaplar korunacak.")
                  )
                    void hub.run("claim", { version: t.version });
                }}
              >
                {t.writing ? "Görevi bırak" : t.writer ? "Notları devral" : "Notları ben tutacağım"}
              </button>
            </article>
          )}
          {own || (five && idx < labels.length && t.writing) ? (
            <form
              key={String(own) + idx}
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                void hub.run(own ? "card" : "project", {
                  index: idx,
                  text: f.get("text"),
                  share: f.has("share"),
                });
              }}
            >
              <small>
                {own ? (five ? "Kendi notun" : "Arkadaşına sor") : "Ortak fikir · bir kişi yazsın"}{" "}
                · {idx + 1}/{prompts.length}
              </small>
              <progress value={idx + 1} max={prompts.length} />
              <label>
                {prompts[idx]}
                <textarea
                  name="text"
                  required
                  maxLength={!own && idx < 2 ? 55 : 240}
                  placeholder={
                    own
                      ? five
                        ? "Kendi cevabını yaz"
                        : "Soruyu kendi sözlerinle sor ve yanıtı yaz"
                      : "Grup adına yaz"
                  }
                />
              </label>
              {own && five ? (
                <label className="share">
                  <input type="checkbox" name="share" />
                  Adımla sahnede ve oylamada paylaş
                </label>
              ) : (
                <small>
                  {own
                    ? "Notu sadece sen görürsün. Özel bilgileri yazma."
                    : "Not tutucu gönderdiğinde ortak fikir herkesle paylaşılır."}
                </small>
              )}
              <button disabled={hub.busy}>
                Kaydet{idx + 1 < prompts.length ? " ve ilerle" : ""}
              </button>
            </form>
          ) : (
            <article>
              {!five
                ? "Tanışma kartların tamamlandı."
                : t.solution
                  ? "Fikriniz sahneye hazır."
                  : t.writing
                    ? "Ortak fikri kontrol edip sahneye gönder."
                    : t.writer
                      ? t.writer + " ortak fikri yazıyor."
                      : "Masadan biri not tutmayı üstlensin."}
            </article>
          )}
          {t.cafe && <Gallery hub={hub} item={t} edit={t.writing && !t.solution} />}
          {t.cafe && t.writing && !t.solution && Object.keys(t.pictures || {}).length > 0 && !sendPromptClosed && (
            <div className="ls-person-overlay" role="dialog" aria-modal="true" aria-label="Kafeyi sahneye gönder">
              <section className="ls-profile-sheet">
                <small>FIVE · NOT TUTUCU</small>
                <h2>☕ Kafenizi sahneye gönderin</h2>
                <p>Görselleriniz yüklendi. Eksik alan olsa da şimdi gönderin; kafeniz sahnede ve oylamada görünsün.</p>
                <button className="ls-primary ls-dialog-action" disabled={hub.busy} onClick={() => { closeSendPrompt(true); void hub.run("publish", {}); }}>Kafeyi sahneye gönder</button>
                <button className="ls-secondary ls-dialog-action" onClick={() => closeSendPrompt(true)}>Önce alanları tamamlayayım</button>
              </section>
            </div>
          )}
          {t.cafe && t.writing && !t.solution && t.project.length < labels.length && Object.keys(t.pictures || {}).length > 0 && (
            <form
              className="cafe-quick-send"
              onSubmit={(e) => {
                e.preventDefault();
                void hub.run("publish", { pitch: new FormData(e.currentTarget).get("pitch") });
              }}
            >
              <p>Görselleriniz hazır. Alanlar eksik olsa da kafenizi şimdi sahneye gönderebilirsiniz.</p>
              <textarea name="pitch" maxLength={180} placeholder="Kafenizi tek cümlede anlatın · isteğe bağlı" />
              <button className="ls-primary" disabled={hub.busy}>Sahneye gönder</button>
            </form>
          )}
          {t.project.length > 0 && (
            <article className="team-result">
              <strong>Ortak fikrimiz</strong>
              {t.pitch && <p>“{t.pitch}”</p>}
              <Project cafe={t.cafe} values={t.project} />
              {t.writing && t.project.length === labels.length && !t.solution && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void hub.run("publish", { pitch: new FormData(e.currentTarget).get("pitch") });
                  }}
                >
                  {t.cafe && (
                    <label>
                      Sahne mesajınız · isteğe bağlı
                      <textarea
                        name="pitch"
                        maxLength={180}
                        placeholder="Kafenizi tek cümlede anlatın"
                      />
                      <small>Mesaj ve eklediğiniz görseller herkesle paylaşılır.</small>
                    </label>
                  )}
                  <button disabled={hub.busy}>Sahneye gönder</button>
                </form>
              )}
            </article>
          )}
          {!!t.cards.length && (
            <details className="my-ideas">
              <summary>Benim notlarım · {t.cards.length}</summary>
              {t.cards.map((c, i) => (
                <p key={i}>
                  <small>
                    {questions[i]} · {c.share ? "Sahne" : "Özel"}
                  </small>

                  {c.text}
                </p>
              ))}
            </details>
          )}
        </>
      )}
      {!five && (
        <button
          className="match-next"
          disabled={hub.busy}
          onClick={() => {
            if (confirm("Bu gruptan ayrılıp yeni bir eşleşme beklemek istiyor musun?"))
              void hub.run("rematch");
          }}
        >
          <Shuffle size={20} aria-hidden="true" />
          Yeni gruba geç
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      )}
      <Notice hub={hub} />
    </section>
  );
}
function Project({ values, cafe }: { values: string[]; cafe?: boolean }) {
  return (
    <div className="idea-fields">
      {values.map((v, i) => (
        <p key={i}>
          <small>{(cafe ? cafeFields : fields)[i]}</small>

          {v}
        </p>
      ))}
    </div>
  );
}
function CafeScores({ data }: { data: Data }) {
  const labels = ["Yaratıcılık", "Mekân konsepti", "İmza ürünü"];
  const entries = data.tables
    .filter((t) => t.cafe)
    .map((t) => {
      const rows = t.scoreRows || [];
      const means = labels.map(
        (_, i) => rows.reduce((sum, row) => sum + row[i], 0) / (rows.length || 1),
      );
      return { t, rows, means, total: means.reduce((a, b) => a + b, 0) };
    })
    .sort((a, b) => b.total - a.total || a.t.number - b.t.number);
  return (
    <section className="cafe-scores">
      <small>
        {data.poll === "closed"
          ? "Final sonuçları"
          : data.poll === "open"
            ? "Canlı oylama"
            : "Hazırlık · 20 dk"}
      </small>
      <h2>Kafe puanları</h2>
      <p>
        {entries.filter((e) => e.t.solution).length} / {entries.length} teslim ·{" "}
        {entries.reduce((a, b) => a + b.rows.length, 0)} değerlendirme
      </p>
      <div className="score-key">
        {labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      {entries.map(({ t, rows, means, total }) => (
        <details key={t.number}>
          <summary>
            <span>
              <strong>{t.solution || t.project[1] || "Grup " + t.number}</strong>
              <small>
                {t.project[0] || "Grup " + t.number} · {t.name} ·{" "}
                {t.solution ? rows.length + " oy" : "Taslak"}
              </small>
            </span>
            <b>{rows.length ? total.toFixed(2) + " / 15" : "—"}</b>
            <span className="score-track">
              {means.map((v, i) => (
                <i key={i} style={{ width: (100 * v) / 15 + "%" }} />
              ))}
            </span>
          </summary>
          {labels.map((label, i) => (
            <div key={label}>
              <span>{label}</span>
              <b>{rows.length ? means[i].toFixed(2) : "—"} / 5</b>
            </div>
          ))}
          {rows.map((row, i) => (
            <div key={i}>
              <span>Oy {i + 1}</span>
              <b>
                {row.join(" · ")} = {row.reduce((a, b) => a + b, 0)}
              </b>
            </div>
          ))}
        </details>
      ))}
    </section>
  );
}
function Showcase({ hub, stage }: Props & { stage: boolean }) {
  const d = hub.data!,
    closed = d.poll === "closed";
  const [active, pick] = useState(0);
  // While voting, a participant only sees the teams they can score: their own team is left out.
  const voting = !stage && d.poll === "open";
  const list = [...d.creations]
    .filter((v) => !voting || !v.mine)
    .sort((a, b) => (closed ? (b.average || 0) - (a.average || 0) : a.number - b.number));
  const remaining = voting ? list.filter((v) => !v.scores).length : 0;
  const c = list.find((v) => v.number === active) || list[0];
  if (!c) return null;
  const position = list.indexOf(c);
  const winners = closed ? list.filter((v) => v.votes && v.average === list[0].average) : [];
  const move = (step: number) => pick(list[(position + step + list.length) % list.length].number);
  // Swipe left/right on phones to move between projects.
  const touchX = useRef<number | null>(null);
  return (
    <section className="guide">
      {c.cafe ? (
        <>
          <h2>
            {closed
              ? winners.length
                ? "En iyi kafe · " + winners.map((v) => v.solution).join(" / ")
                : "Oylama bitti · Oy yok"
              : d.poll === "open"
                ? "En iyi kafeyi seç"
                : "Kafe sunumları"}
          </h2>
          <div className="cafe-pages">
            <button onClick={() => move(-1)}>← Önceki</button>
            <span>
              {position + 1} / {list.length}
            </span>
            <button onClick={() => move(1)}>Sonraki →</button>
          </div>
        </>
      ) : (
        <>
          <h2>{closed ? "Gecenin fikirleri" : "Ortak soru"}</h2>
          <p>{d.challenge}</p>
        </>
      )}
      {voting && c.cafe && (
        <p role="status">
          {remaining === 0
            ? "🎉 Bütün kafeleri oyladın. İstersen puanlarını değiştirebilirsin."
            : `${list.length - remaining} / ${list.length} kafe oylandı · Puanla, sıradaki kafe kendiliğinden açılır.`}
        </p>
      )}
      {!voting && <div className="guide-team">
        {list.map((v) => (
          <button key={v.number} aria-pressed={v === c} onClick={() => pick(v.number)}>
            {v.cafe ? v.solution : v.project[0]}{" "}
            {closed ? (v.votes ? v.average?.toFixed(1) + "/15" : "Oy yok") : v.scores ? "✓" : ""}
          </button>
        ))}
      </div>}
      <article
        key={c.number}
        className={c.cafe ? "cafe-slide" : ""}
        onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          touchX.current = null;
          const end = e.changedTouches[0]?.clientX;
          if (start == null || end == null || Math.abs(end - start) < 60 || list.length < 2) return;
          move(end < start ? 1 : -1);
        }}
      >
        <small>
          GRUP {c.number} · {c.project[0]}
        </small>
        <h2>{c.solution}</h2>
        {c.cafe && (
          <>
            {c.pitch && <aside>“{c.pitch}”</aside>}
            <Gallery hub={hub} item={c} />
            {closed && (
              <small>
                {c.votes} oy · {c.votes ? c.average?.toFixed(2) + " / 15" : "Puan yok"}
              </small>
            )}
          </>
        )}
        {c.project.slice(2).map((v, i) => (
          <p key={i}>
            <small>{(c.cafe ? cafeFields : fields)[i + 2]}</small>

            {v}
          </p>
        ))}
        {!!c.shared.length && (
          <details>
            <summary>Paylaşılan notlar · {c.shared.length}</summary>
            {c.shared.map((n, i) => (
              <p key={i}>
                <small>
                  {n.name} · {personal[n.index]}
                </small>

                {n.text}
              </p>
            ))}
          </details>
        )}
        {stage ? (
          <aside>
            {c.cafe
              ? "🎤 İlk kez gelen birine ne ikram edersiniz?"
              : "🎤 Neden bu konuyu seçtiniz? Bu fikri hayata geçirmek için ilk ne yapardınız?"}
          </aside>
        ) : (
          d.poll === "open" &&
          (c.mine ? (
            "Kendi grubuna puan veremezsin."
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const scored = c.number;
                void hub
                  .run("vote", {
                    number: c.number,
                    voteRound: c.round,
                    scores: Array.from(new FormData(e.currentTarget).values(), Number),
                  })
                  .then((ok) => {
                    // Move straight to the next team still waiting for this person's score.
                    const next = ok && list.find((v) => v.number !== scored && !v.scores);
                    if (next) pick(next.number);
                  });
              }}
            >
              {(c.cafe
                ? ["Yaratıcılık", "Mekân konsepti", "İmza ürünü"]
                : ["Yaratıcılık", "Uygulanabilirlik", "Etki"]
              ).map((k, i) => (
                <fieldset key={k}>
                  <legend>{k}</legend>
                  {[1, 2, 3, 4, 5].map((v) => (
                    <label key={v}>
                      <input
                        type="radio"
                        required
                        name={k}
                        value={v}
                        defaultChecked={c.scores?.[i] === v}
                      />
                      {v}
                    </label>
                  ))}
                </fieldset>
              ))}
              <button disabled={hub.busy}>
                {c.scores ? "✓ Puanını güncelle" : "Puanını gönder"}
              </button>
            </form>
          ))
        )}
      </article>
    </section>
  );
}

function GroupChat({ hub }: Props) {
  const d = hub.data!,
    t = d.table!;
  const [open, toggle] = useState(true);
  const [draft, write] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const last = d.notes.at(-1)?.at;
  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [open, last]);
  return (
    <section className="team-chat">
      <button className="chat-title" aria-expanded={open} onClick={() => toggle(!open)}>
        <MessagesSquare size={20} />
        <span>
          {d.guided === 3 ? "Masa" : "Grup"} sohbeti
          <small>
            {t.name} · Grup {t.number} · {t.members.length} kişi
          </small>
        </span>
        <ChevronDown size={18} />
      </button>
      <div hidden={!open}>
        <div ref={log} role="log" aria-label="Grup mesajları">
          {!d.notes.length && <p>İlk mesajı sen yaz. Nerede buluşuyorsunuz?</p>}
          {d.notes.map((m, i) => (
            <div className="chat-line" data-own={!!m.mine} key={m.at + "-" + i}>
              <small>
                {m.mine ? "Sen" : m.name} ·{" "}
                {new Date(m.at).toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit" })}
              </small>
              {m.text}
            </div>
          ))}
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (draft.trim() && (await hub.run("note", { text: draft.trim(), kind: "Not" })))
              write("");
          }}
        >
          <input
            aria-label="Grubuna mesaj yaz"
            placeholder={t.here ? "Grubuna yaz…" : "Nerede buluşalım?"}
            value={draft}
            disabled={hub.busy}
            onChange={(e) => write(e.target.value)}
            maxLength={300}
          />
          <button type="submit" disabled={hub.busy || !draft.trim()} aria-label="Mesaj gönder">
            <ArrowUp size={19} />
          </button>
        </form>
      </div>
    </section>
  );
}
type Faces = { event: string; datasetId?: string; token: string };
const groupNames =
  "Panda Tiger Fox Swan Eagle Lion Zebra Dolphin Wolf Falcon Koala Bear Owl Jaguar Turtle Otter Whale Rabbit Lynx Penguin Deer Shark Leopard Raven Sparrow Orca Seal Robin Gecko Bison Crane Hawk Camel Moose".split(
    " ",
  );
function TeamPanel({
  t,
  five,
  faces,
  phase,
}: {
  t: Seat;
  five: boolean;
  faces?: Faces;
  phase: number;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [member, select] = useState<number | null>(null);
  const name =
    groupNames[(t.number - 1) % groupNames.length] +
    (t.number > groupNames.length ? " " + Math.ceil(t.number / groupNames.length) : "");
  const selected = member == null ? null : t.members[member];
  function face(m: Seat["members"][number]) {
    return faces && m.participantId ? (
      <LaunchAvatar {...faces} id={m.participantId} name={m.name} />
    ) : (
      <span className="ls-avatar">{m.name.charAt(0)}</span>
    );
  }
  function show(i: number | null) {
    select(i);
    modal.current?.showModal();
  }
  return (
    <>
      <button
        className="group-compass"
        onClick={() => panel.current?.scrollIntoView({ block: "start" })}
      >
        <MapPin size={16} />
        <span>{t.name}</span>
        <strong>
          {name} · {String(t.number).padStart(2, "0")}
        </strong>
      </button>
      <section ref={panel} className="ls-panel ls-match-group guided-team">
        <div className="ls-match-heading">
          <div>
            <small>
              {five ? "MASAN" : "GRUBUN"} · {String(t.number).padStart(2, "0")}
            </small>
            <h1>{name}</h1>
          </div>
          <button className="ls-secondary" onClick={() => show(null)}>
            Grup adını büyüt
          </button>
        </div>
        <div className="team-place">
          <MapPin size={20} />
          <div>
            <strong>{t.name}</strong>
            {t.topic && t.topic !== t.name && <small>{t.topic}</small>}
          </div>
        </div>
        {five && location.pathname.startsWith("/19-aralik") && <FloorPlan highlight={t.name} compact />}
        <div className="ls-members" data-size={t.members.length}>
          {t.members.map((m, i) => (
            <div key={i}>
              <button onClick={() => show(i)} aria-label={m.name + " profilini aç"}>
                {face(m)}
                <strong>
                  {m.name}
                  {i === t.mine ? " · sen" : ""}
                </strong>
                {m.publicCode && <small className="ls-member-code">{m.publicCode}</small>}
                {m.jobTitle && <small className="ls-member-title">{m.jobTitle}</small>}
                <small className="team-status" data-arrived={m.arrived}>
                  {m.left ? "Ayrıldı" : m.arrived ? "✓ Burada" : "Yolda"}
                </small>
              </button>
            </div>
          ))}
        </div>
        <div className="ls-match-purpose">
          <h2>{five ? "Masanın amacı" : "Grubun amacı"}</h2>
          <p>
            {
              [
                "",
                t.purpose ||
                  "Herkesle tanış. Ne yaptıklarını ve iş dışında neleri sevdiklerini sor.",
                t.purpose ||
                  "Birbirinizin ihtiyaçlarını dinleyin ve birlikte atabileceğiniz bir adım bulun.",
                "Rollerinizi seçin ve ortak fikrinizi birlikte geliştirin.",
              ][phase]
            }
          </p>
        </div>
      </section>
      <dialog
        ref={modal}
        className="team-dialog"
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <div>
          {selected ? (
            <>
              {face(selected)}
              <h2>{selected.name}</h2>
              <small>{[selected.publicCode, selected.jobTitle].filter(Boolean).join(" · ")}</small>
              <p>{selected.intro}</p>
            </>
          ) : (
            <>
              <small>
                {five ? "Masa" : "Grup"} {t.number}
              </small>
              <h1>{name}</h1>
            </>
          )}
          <p>
            {t.name} · {t.topic}
          </p>
          <button onClick={() => modal.current?.close()}>Kapat</button>
        </div>
      </dialog>
    </>
  );
}
