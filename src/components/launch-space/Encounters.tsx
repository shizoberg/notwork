import { AnswerStage } from "./AnswerStage";
import { useEffect, useRef, useState } from "react";
import { MessagesSquare, Users, MapPin } from "lucide-react";
type Requester = (a: string, b: Record<string, unknown>) => Promise<any>;
type Answer = {
  id: string;
  question: string;
  text: string;
  visible: boolean;
  mine: boolean;
  sent: boolean;
};
type Seat = {
  number: number;
  name: string;
  topic: string;
  members: { name: string; arrived: boolean; seconds?: number }[];
  solution: string;
  ratings: number[];
  rating?: number;
  here: boolean;
};
type Data = {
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
  contexts?:string[];
  nextTable?:Pick<Seat,"number"|"name"|"topic">;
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
  const seq = useRef(0),
    saving = useRef(false);
  async function run(op = "read", extra: Record<string, unknown> = {}) {
    if (!scope || saving.current) return false;
    const k = ++seq.current;
    if (op !== "read") {
      saving.current = true;
      lock(true);
    }
    try {
      const d = await ref.current("encounters", {
        op,
        revision: data?.revision,
        round: data?.round,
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
    lock(false);
    if (!scope) return;
    void run();
    const timer = setInterval(() => {
      if (!document.hidden) void run();
    }, 12000);
    return () => {
      seq.current++;
      clearInterval(timer);
    };
  }, [scope]);
  return { data, run, error, busy };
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
  const all = d.answers.filter((a) => a.visible),
    pending = d.answers.filter((a) => a.mine && !a.visible);
  return (
    <section className="enc gold">
      <h2>
        <MessagesSquare /> Anket · Cevap havuzu
      </h2>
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
  const d = hub.data;
  if (!d) return null;
  const q = d.questions[index] || d.questions[0],
    people = group.members.filter((m) => !m.isCurrentUser);
  return (
    <details className="enc">
      <summary>Tanışma kartları · {d.questions.length} soru</summary>
      <p>Birini seç, soruyu ona sor ve cevabını yaz. Onaylarsa My Space’te isimsiz görünür.</p>
      <select
        aria-label="Kime soruyorsun?"
        value={to}
        onChange={(e) => {
          pick(e.target.value);
          done(false);
          write("");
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
                write("");
              }
            }}
          >
            Onaya gönder
          </button>
          {d.questions.length > 1 && (
            <button
              onClick={() => {
                next((index + 1) % d.questions.length);
                write("");
                done(false);
              }}
            >
              Sonraki →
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
  return (
    <strong>
      {elapsed < 90 ? "Masana geç" : left ? "Çözüm süresi" : "Süre doldu"} · {Math.floor(left / 60)}
      :{String(left % 60).padStart(2, "0")}
    </strong>
  );
}
export function Round({ hub }: Props) {
  const d = hub.data,
    t = d?.table;
  if (!d)
    return (
      <section className="enc">
        <Notice hub={hub} />
        <button onClick={() => hub.run()}>Masaları yenile</button>
      </section>
    );
  return (
    <section className="enc lilac">
      <h2>
        <Users /> Five · {d.count} kişi
      </h2>
      {d.mode === "collect" ? (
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
            Tur {d.round} · Masa {t.number}
          </small>
          <h2>
            <MapPin />
            {t.name}
          </h2>
          <Clock data={d} />
          <div className="five-topic"><small>Bu masada konuşulacaklar</small><h3>{t.topic}</h3></div>
          {d.nextTable && <div className="five-topic upcoming"><small>Sonraki masan · planlanan</small><h3>{d.nextTable.name}</h3><p>{d.nextTable.topic}</p></div>}
          {t.members.map((m, i) => (
            <p key={i}>
              {m.arrived ? "✓" : "○"} {m.name}
            </p>
          ))}
          {!t.here ? (
            <button disabled={hub.busy} onClick={() => hub.run("arrive")}>
              Masadayım
            </button>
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
      { id: string; displayName?: string; discussion?:string; title: string; code: string }[]
    >([]),
    [message, notify] = useState("");
  async function refresh(id?: string, displayName?: string, discussion?:string) {
    try {
      const r = await fetch("/api/admin/event-products/five", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          event: "19-aralik-2026",
          action: id ? "renameTable" : "tableNames",
          id,
          displayName, discussion,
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
  return (
    <section className="enc lilac">
      <button onClick={() => show(true)}>Cevap havuzunu sahneye yansıt</button>
      {opened && <AnswerStage data={d} close={() => show(false)} />}
      <h2>Five · Masa yönetimi</h2>
      <details>
        <summary>Serbest masalar · {rows.length}</summary>
        <button onClick={() => refresh()}>Listeyi yenile</button>
        {rows.map((t) => (
          <form
            key={t.id}
            onSubmit={(e) => {
              e.preventDefault();
              const fields=new FormData(e.currentTarget); void refresh(t.id,String(fields.get("name")),String(fields.get("discussion")));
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
            <label>Konuşma konusu<textarea name="discussion" maxLength={240} defaultValue={t.discussion||""} rows={2}/></label>
            <button>Masayı kaydet</button>
          </form>
        ))}
        {message}
      </details>
      <article>
        <small>
          {{ manual: "Serbest masalar", collect: "Katılım açık", active: "Tur aktif" }[d.mode]} ·{" "}
          {d.count}/{d.names.length * 5} kişi
        </small>
        <p>
          Katılımı açınca Five’da üç soru görünür. Masaları atadığında 90 saniyelik yerleşme ve 12
          dakikalık çözüm süresi başlar. Yeni tur tüm kayıtlıları, yeniden dağıtma yalnızca masaya
          gelenleri kullanır.
        </p>
        {d.mode === "active" && <Clock key={d.round} data={d} />}
        {d.round > 0 && (
          <label>
            <input type="checkbox" checked={anchor} onChange={(e) => toggle(e.target.checked)} />{" "}
            Yeni turda her masada iki kişiyi sabit tut (önizlemedeki dağılım değişir)
          </label>
        )}
        <div className="enc-row">
          {ops.map(([op, label]) => (
            <button
              key={op}
              disabled={
                hub.busy ||
                op === d.mode ||
                (op === "balance" && (d.mode !== "active" || d.now - d.started < 90000)) ||
                (op === "start" && (d.mode === "manual" || d.count < 2))
              }
              onClick={() => {
                if (confirm(label + "?")) void hub.run(op, { anchor });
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
            {t.members.map((m, i) => (
              <p key={i}>
                {m.arrived ? "✓" : "○"} {m.name} {m.seconds != null && m.seconds + " sn"}
              </p>
            ))}
            <p>{t.solution}</p>Puanlar · {t.ratings.join(", ") || "—"}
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
          if (await hub.run("settings", { names: lines("names"), contexts:lines("names").map((_,i)=>String(form.get("topic"+i)??"")), questions: lines("questions") }))
            notify("Ayarlar kaydedildi.");
        }}
      >
        <label>
          Five · Her satıra bir buluşma noktası
          <textarea rows={6} name="names" required defaultValue={d.names.join("\n")} />
        </label>
        <details><summary>Masa konuları · {d.names.length}</summary>
        <p>Konular masa numarasına bağlıdır. Yeni masa eklediğinde önce adını kaydet. Boş bırakırsan katılımcının ihtiyacı gösterilir.</p>
        {d.names.map((name,i)=><label key={i}>{i+1} · {name}<textarea rows={2} maxLength={240} name={"topic"+i} defaultValue={d.contexts?.[i]||""} placeholder="Bu masada ne konuşulacak?" /></label>)}</details>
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
